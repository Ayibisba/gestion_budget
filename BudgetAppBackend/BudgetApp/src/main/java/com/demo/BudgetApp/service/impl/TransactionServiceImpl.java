package com.demo.BudgetApp.service.impl;

import com.demo.BudgetApp.dto.response.DashboardResponse;
import com.demo.BudgetApp.dto.response.TransactionResponse;
import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.model.enums.TypeTransaction;
import com.demo.BudgetApp.repository.TransactionRepository;
import com.demo.BudgetApp.service.TransactionService;
import com.demo.BudgetApp.service.ia.ClassificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final ClassificationService classificationService;

    @Override
    public Transaction createTransaction(Transaction transaction) {
        //  Validation de l'utilisateur
        if (transaction.getUser() == null || transaction.getUser().getId() == null) {
            throw new IllegalArgumentException("L'utilisateur est obligatoire pour créer une transaction");
        }

        log.info("📝 Creating transaction '{}' for user ID {}",
                transaction.getLabel(),
                transaction.getUser().getId());

        if (transaction.getCategory() == null && transaction.getLabel() != null) {
            log.info("🤖 Catégorie non définie, activation de la classification automatique");

            ClassificationService.CategoryPrediction prediction = classificationService.predictCategory(
                    transaction.getLabel(),
                    transaction.getUser().getId()
            );

            transaction.setCategory(prediction.category());
            transaction.setConfidenceScore(prediction.confidenceScore());

            log.info("🤖 IA a prédit la catégorie '{}' avec {}% de confiance",
                    prediction.category().getName(),
                    Math.round(prediction.confidenceScore() * 100));
        } else if (transaction.getCategory() != null) {
            // Si l'utilisateur a choisi manuellement, confiance = 100%
            transaction.setConfidenceScore(1.0);
            log.info("✅ Catégorie définie manuellement: {}",
                    transaction.getCategory().getName());
        }

        return transactionRepository.save(transaction);
    }

    @Override
    public Transaction updateTransaction(Long id, Transaction updatedTransaction) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found with id: " + id));

        if (updatedTransaction.getLabel() != null)
            transaction.setLabel(updatedTransaction.getLabel());
        if (updatedTransaction.getAmount() != null)
            transaction.setAmount(updatedTransaction.getAmount());
        if (updatedTransaction.getDate() != null)
            transaction.setDate(updatedTransaction.getDate());
        if (updatedTransaction.getType() != null)
            transaction.setType(updatedTransaction.getType());
        if (updatedTransaction.getCategory() != null)
            transaction.setCategory(updatedTransaction.getCategory());
        if (updatedTransaction.getIsSimulated() != null)
            transaction.setIsSimulated(updatedTransaction.getIsSimulated());

        if(updatedTransaction.getConfidenceScore() != null) {
            transaction.setConfidenceScore(updatedTransaction.getConfidenceScore());
        }


        return transactionRepository.save(transaction);
    }

    @Override
    public void deleteTransaction(Long id) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found with id: " + id));
        transactionRepository.delete(transaction);
        log.info("🗑️ Transaction '{}' has been deleted", id);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Transaction> getTransactionById(Long id) {
        return transactionRepository.findById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Transaction> getTransactionsForUser(Long userId) {
        return transactionRepository.findByUserIdOrderByDateDesc(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Transaction> getTransactionsForUserBetweenDates(Long userId, LocalDate startDate, LocalDate endDate) {
        return transactionRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, startDate, endDate);
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getTotalRevenue(Long userId) {
        return transactionRepository.sumRevenus(userId);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public BigDecimal getTotalExpenses(Long userId) {
        return transactionRepository.sumDepenses(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Object[]> getCategoryDistribution(Long userId, TypeTransaction type) {
        return transactionRepository.repartitionParCategory(userId, type);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Transaction> getTransactionsByCategoryForUser(Long userId, Long categoryId) {
        return transactionRepository.findByCategoryIdAndUserId(categoryId, userId);
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardResponse getDashBoard(Long userId) {
        log.info("📊 Chargement du dashboard pour l'utilisateur {}", userId);

         List<Transaction> transactions = transactionRepository
                .findByUserIdWithCategoryOrderByDateDesc(userId);

        // 1. Calcul de base
        BigDecimal totalRevenu = BigDecimal.ZERO;
        BigDecimal totalDepense = BigDecimal.ZERO;
        int autoIA = 0;

        for (Transaction t : transactions) {
            if (t.getType() == TypeTransaction.REVENU) {
                totalRevenu = totalRevenu.add(t.getAmount());
            } else {
                totalDepense = totalDepense.add(t.getAmount());
            }

            // Compter les classifications IA
            if (t.getConfidenceScore() != null && t.getConfidenceScore() < 1.0) {
                autoIA++;
            }
        }

        // 2. Taux automatisation IA
        double tauxIA = transactions.isEmpty()
                ? 0.0
                : (autoIA * 100.0) / transactions.size();

        // 3. Dépenses par catégorie
        List<DashboardResponse.CategoryStat> depenses = buildCategoryStats(transactions);

        // 4. Dernières 5 transactions
        List<TransactionResponse> dernieres = transactions.stream()
                .limit(5)
                .map(this::mapToTransactionResponse)
                .toList();

        // 5. Construction réponse
        DashboardResponse response = DashboardResponse.builder()
                .totalRevenu(totalRevenu)
                .totalDepense(totalDepense)
                .totalBalance(totalRevenu.subtract(totalDepense))
                .tauxAutomatisationIA(Math.round(tauxIA * 100.0) / 100.0)
                .nombreTransactionsClassifiees(autoIA)
                .depensesParCategorie(depenses)
                .dernieresTransactions(dernieres)
                .build();

        log.info("✅ [DASHBOARD] Généré : {} revenus, {} dépenses, {}% IA",
                totalRevenu, totalDepense, response.getTauxAutomatisationIA());

        return response;
    }


    //Méthode helper
    private List<DashboardResponse.CategoryStat> buildCategoryStats(List<Transaction> transactions) {

        Map<String, CategoryData> categoryMap = new HashMap<>();

        for (Transaction t : transactions) {
            if (t.getType() == TypeTransaction.DEPENSE && t.getCategory() != null) {
                String name = t.getCategory().getName();
                String icon = t.getCategory().getIcon();

                categoryMap.putIfAbsent(
                        name,
                        new CategoryData(icon, BigDecimal.ZERO)
                );

                CategoryData data = categoryMap.get(name);
                data.montant = data.montant.add(t.getAmount());
            }
        }

        return categoryMap.entrySet().stream()
                .map(entry -> DashboardResponse.CategoryStat.builder()
                        .categoryName(entry.getKey())
                        .categoryIcon(entry.getValue().icon)
                        .totalAmount(entry.getValue().montant)
                        .build()
                )
                .sorted((a, b) -> b.getTotalAmount().compareTo(a.getTotalAmount()))
                .toList();
    }

    private static class CategoryData {
        public String icon;
        public BigDecimal montant;

        CategoryData(String icon, BigDecimal montant) {
            this.icon = icon;
            this.montant = montant;
        }
    }


    // Méthode helper pour mapper Transaction → TransactionResponse
    private TransactionResponse mapToTransactionResponse(Transaction transaction) {
        return TransactionResponse.builder()
                .id(transaction.getId())
                .label(transaction.getLabel())
                .amount(transaction.getAmount())
                .date(transaction.getDate())
                .type(transaction.getType())
                .isSimulated(transaction.getIsSimulated())
                .confidenceScore(transaction.getConfidenceScore())
                .categoryId(transaction.getCategory() != null ? transaction.getCategory().getId() : null)
                .categoryName(transaction.getCategory() != null ? transaction.getCategory().getName() : null)
                .categoryIcon(transaction.getCategory() != null ? transaction.getCategory().getIcon() : null)
                .categoryColor(transaction.getCategory() != null ? transaction.getCategory().getColor() : null)
                .build();


    }
}