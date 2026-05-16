package com.demo.BudgetApp.service.impl;

import com.demo.BudgetApp.dto.response.SimulationResponse;
import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.model.enums.TypeTransaction;
import com.demo.BudgetApp.repository.CategoryRepository;
import com.demo.BudgetApp.repository.UserRepository;
import com.demo.BudgetApp.service.SimulationService;
import com.demo.BudgetApp.service.TransactionService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class SimulationServiceImpl implements SimulationService {

    private final TransactionService transactionService;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    private final Random random = new Random();

    @Override
    public SimulationResponse simulateTransfer(
            Long userId,
            String operator,
            String phoneNumber,
            BigDecimal amount,
            String motif
    ) {

        log.info("Simulation Mobile Money");

        // ==========================
        // VALIDATIONS
        // ==========================

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            return SimulationResponse.failure("Montant invalide");
        }

        if (phoneNumber == null || phoneNumber.length() < 9) {
            return SimulationResponse.failure("Numéro invalide");
        }

        String normalizedOperator = operator.trim().toUpperCase();

        List<String> operators = List.of("ORANGE_MONEY", "WAVE");

        if (!operators.contains(normalizedOperator)) {
            return SimulationResponse.failure("Opérateur invalide");
        }

        // ==========================
        // SIMULATION
        // ==========================

        boolean success = random.nextInt(100) < 80;

        if (!success) {

            String[] errors = {
                    "Réseau indisponible",
                    "Transaction refusée",
                    "Solde insuffisant"
            };

            String error =
                    errors[random.nextInt(errors.length)];

            return SimulationResponse.failure(error);
        }

        // ==========================
        // ENREGISTRER DEPENSE
        // ==========================

        try {

            User user = userRepository.findById(userId)
                    .orElseThrow(() ->
                            new RuntimeException("Utilisateur introuvable"));

            Category category = categoryRepository
                    .findByNameIgnoreCase("Mobile Money")
                    .orElseThrow(() ->
                            new RuntimeException("Catégorie introuvable"));

            String operatorName =
                    operator.equals("WAVE")
                            ? "Wave"
                            : "Orange Money";

            String label =
                    operatorName + " -> " + phoneNumber;

            if (motif != null && !motif.isBlank()) {
                label += " (" + motif + ")";
            }

            Transaction transaction = new Transaction();

            transaction.setUser(user);
            transaction.setCategory(category);
            transaction.setLabel(label);
            transaction.setAmount(amount);
            transaction.setType(TypeTransaction.DEPENSE);
            transaction.setDate(LocalDate.now());

            transaction.setIsSimulated(true);

            Transaction saved =
                    transactionService.createTransaction(transaction);

            String reference =
                    generateReference(operator);

            return SimulationResponse.success(
                    reference,
                    operatorName,
                    phoneNumber,
                    amount,
                    motif,
                    saved.getId()
            );

        } catch (Exception e) {

            return SimulationResponse.failure(
                    e.getMessage()
            );
        }
    }

    // ==========================
    // GENERATE REF
    // ==========================

    private String generateReference(String operator) {

        String prefix =
                operator.equals("WAVE")
                        ? "WV"
                        : "OM";

        String date = LocalDate.now()
                .toString()
                .replace("-", "");

        int rand =
                random.nextInt(9000) + 1000;

        return prefix + "-" + date + "-" + rand;
    }
}