package com.demo.BudgetApp.service;

import com.demo.BudgetApp.dto.request.SavingDepositRequest;
import com.demo.BudgetApp.dto.request.SavingGoalRequest;
import com.demo.BudgetApp.dto.response.SavingGoalResponse;
import com.demo.BudgetApp.dto.response.SavingMethodSuggestion;
import com.demo.BudgetApp.mapper.SavingMapper;
import com.demo.BudgetApp.model.SavingDeposit;
import com.demo.BudgetApp.model.SavingGoal;
import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.model.enums.SavingMethod;
import com.demo.BudgetApp.model.enums.SavingStatus;
import com.demo.BudgetApp.model.enums.TypeTransaction;
import com.demo.BudgetApp.repository.SavingDepositRepository;
import com.demo.BudgetApp.repository.SavingGoalRepository;
import com.demo.BudgetApp.repository.TransactionRepository;
import com.demo.BudgetApp.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;


@Service
@RequiredArgsConstructor
@Slf4j

public class SavingService {
    private final SavingGoalRepository savingGoalRepository;
    private final SavingDepositRepository savingDepositRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;


    @Transactional
    public SavingGoalResponse createGoal(SavingGoalRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        SavingGoal goal = SavingMapper.toEntity(request, user);
        SavingGoal saved = savingGoalRepository.save(goal);

        log.info("[SAVING] Goal created: '{}' userId={}",
                saved.getTitre(), request.getUserId());

        return SavingMapper.toResponse(saved);
    }

    // ===== VOIR TOUS LES OBJECTIFS =====
    public List<SavingGoalResponse> getGoals(Long userId) {
        return savingGoalRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(SavingMapper::toResponse)
                .toList();
    }

    // ===== MODIFIER UN OBJECTIF =====
    @Transactional
    public SavingGoalResponse updateGoal(Long goalId, SavingGoalRequest request) {
        SavingGoal goal = getGoalOrThrow(goalId);
        SavingMapper.updateFromRequest(goal, request);
        return SavingMapper.toResponse(savingGoalRepository.save(goal));
    }

    // ===== SUPPRIMER UN OBJECTIF =====
    @Transactional
    public void deleteGoal(Long goalId) {
        SavingGoal goal = getGoalOrThrow(goalId);
        goal.setStatus(SavingStatus.ABANDONED);   // cohérent avec enum
        savingGoalRepository.save(goal);
        log.info("[SAVING] Goal {} abandoned", goalId);
    }

    // ===== AJOUTER UN VERSEMENT =====
    @Transactional
    public SavingGoalResponse addDeposit(Long goalId, SavingDepositRequest request) {
        SavingGoal goal = getGoalOrThrow(goalId);

        if (goal.getStatus() == SavingStatus.REACHED)
            throw new RuntimeException("This goal is already reached");

        if (goal.getStatus() == SavingStatus.ABANDONED)
            throw new RuntimeException("This goal has been abandoned");

        // Créer le versement
        SavingDeposit deposit = SavingDeposit.builder()
                .amount(request.getAmount())
                .note(request.getNote())
                .savingGoal(goal)
                .build();

        savingDepositRepository.save(deposit);
        goal.getDeposits().add(deposit);

        // Mettre à jour le montant actuel
        goal.setCurrentAmount(
                goal.getCurrentAmount().add(request.getAmount())
        );

        // Objectif atteint automatiquement ?
        if (goal.getCurrentAmount().compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus(SavingStatus.REACHED);   // cohérent avec enum
            log.info("[SAVING] Goal '{}' REACHED!", goal.getTitre());
        }

        return SavingMapper.toResponse(savingGoalRepository.save(goal));
    }

    // ===== SUGGÉRER LES 2 MÉTHODES =====
    public List<SavingMethodSuggestion> suggestMethods(Long goalId, Long userId) {
        SavingGoal goal = getGoalOrThrow(goalId);

        // 3 derniers mois de transactions
        LocalDateTime threeMonthsAgo = LocalDateTime.now().minusMonths(3);
        List<Transaction> recentTx = transactionRepository
                .findByUserIdAndCreatedAtAfterOrderByCreatedAtDesc(userId, threeMonthsAgo);

        // Calcul revenus et dépenses totaux
        BigDecimal totalRevenu = recentTx.stream()
                .filter(t -> t.getType() == TypeTransaction.REVENU)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalDepenses = recentTx.stream()
                .filter(t -> t.getType() == TypeTransaction.DEPENSE)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Moyennes mensuelles
        BigDecimal revenuMoyen = totalRevenu
                .divide(BigDecimal.valueOf(3), 0, RoundingMode.HALF_UP);
        BigDecimal depensesMoyennes = totalDepenses
                .divide(BigDecimal.valueOf(3), 0, RoundingMode.HALF_UP);

        // Montant restant
        BigDecimal remaining = goal.getTargetAmount()
                .subtract(goal.getCurrentAmount())
                .max(BigDecimal.ZERO);

        // Méthode 1 — Surplus
        BigDecimal surplus = revenuMoyen
                .subtract(depensesMoyennes)
                .max(BigDecimal.ZERO);

        // Méthode 2 — 20%
        BigDecimal vingtPercent = revenuMoyen
                .multiply(BigDecimal.valueOf(0.20))
                .setScale(0, RoundingMode.HALF_UP);

        return List.of(
                SavingMapper.toMethodSuggestion(
                        SavingMethod.SURPLUS, surplus,
                        remaining, revenuMoyen, depensesMoyennes),
                SavingMapper.toMethodSuggestion(
                        SavingMethod.VINGT_PERCENT, vingtPercent,
                        remaining, revenuMoyen, depensesMoyennes)
        );
    }

    // ===== CHOISIR UNE MÉTHODE =====
    @Transactional
    public SavingGoalResponse chooseMethod(Long goalId,
                                           SavingMethod method,
                                           BigDecimal monthlyAmount) {
        SavingGoal goal = getGoalOrThrow(goalId);
        goal.setMethod(method);
        goal.setMonthlyAmount(monthlyAmount);
        log.info("[SAVING] Method {} chosen for goal {}", method, goalId);
        return SavingMapper.toResponse(savingGoalRepository.save(goal));
    }

    // ===== UTILITAIRE =====
    private SavingGoal getGoalOrThrow(Long goalId) {
        return savingGoalRepository.findById(goalId)
                .orElseThrow(() -> new RuntimeException("Goal not found"));
    }
}
