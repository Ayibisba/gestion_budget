package com.demo.BudgetApp.mapper;
import com.demo.BudgetApp.dto.request.SavingGoalRequest;
import com.demo.BudgetApp.dto.response.SavingDepositResponse;
import com.demo.BudgetApp.dto.response.SavingGoalResponse;
import com.demo.BudgetApp.dto.response.SavingMethodSuggestion;
import com.demo.BudgetApp.model.SavingDeposit;
import com.demo.BudgetApp.model.SavingGoal;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.model.enums.SavingMethod;
import com.demo.BudgetApp.model.enums.SavingStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collections;
import java.util.List;

public class SavingMapper {
    private SavingMapper() {}

    // ===== REQUEST → ENTITÉ =====
    public static SavingGoal toEntity(SavingGoalRequest request, User user) {
        return SavingGoal.builder()
                .titre(request.getTitre())
                .targetAmount(request.getTargetAmount())
                .deadline(request.getDeadline())
                .user(user)
                .build();
    }

    // ===== ENTITÉ → RESPONSE =====
    public static SavingGoalResponse toResponse(SavingGoal goal) {

        // Montant restant
        BigDecimal remaining = goal.getTargetAmount()
                .subtract(goal.getCurrentAmount())
                .max(BigDecimal.ZERO);

        // Progression en pourcentage
        int progressPercent = goal.getTargetAmount()
                .compareTo(BigDecimal.ZERO) > 0
                ? goal.getCurrentAmount()
                .multiply(BigDecimal.valueOf(100))
                .divide(goal.getTargetAmount(), 0, RoundingMode.HALF_UP)
                .min(BigDecimal.valueOf(100))
                .intValue()
                : 0;

        // Mois restants selon la méthode choisie
        int monthsRemaining = 0;
        if (goal.getMonthlyAmount() != null &&
                goal.getMonthlyAmount().compareTo(BigDecimal.ZERO) > 0 &&
                remaining.compareTo(BigDecimal.ZERO) > 0) {
            monthsRemaining = remaining
                    .divide(goal.getMonthlyAmount(), 0, RoundingMode.CEILING)
                    .intValue();
        }

        // Label lisible de la méthode
        String methodLabel = null;
        if (goal.getMethod() != null) {
            methodLabel = goal.getMethod() == SavingMethod.SURPLUS
                    ? "Saving on surplus"
                    : "20% rule";
        }

        // Versements
        List<SavingDepositResponse> deposits = goal.getDeposits() != null
                ? goal.getDeposits().stream()
                .map(SavingMapper::toDepositResponse)
                .toList()
                : Collections.emptyList();

        return SavingGoalResponse.builder()
                .id(goal.getId())
                .titre(goal.getTitre())
                .targetAmount(goal.getTargetAmount())
                .currentAmount(goal.getCurrentAmount())
                .monthlyAmount(goal.getMonthlyAmount())
                .method(goal.getMethod())
                .methodLabel(methodLabel)
                .status(goal.getStatus())
                .deadline(goal.getDeadline())
                .createdAt(goal.getCreatedAt())
                .progressPercent(progressPercent)
                .remainingAmount(remaining)
                .monthsRemaining(monthsRemaining)
                .deposits(deposits)
                .build();
    }

    // ===== VERSEMENT → RESPONSE =====
    public static SavingDepositResponse toDepositResponse(SavingDeposit deposit) {
        return SavingDepositResponse.builder()
                .id(deposit.getId())
                .amount(deposit.getAmount())
                .date(deposit.getDate())
                .note(deposit.getNote())
                .build();
    }

    // ===== SUGGESTION DE MÉTHODE =====
    public static SavingMethodSuggestion toMethodSuggestion(
            SavingMethod method,
            BigDecimal monthlyAmount,
            BigDecimal remaining,
            BigDecimal revenuMoyen,
            BigDecimal depensesMoyennes) {

        // Calcul du nombre de mois
        int monthsToGoal = monthlyAmount.compareTo(BigDecimal.ZERO) > 0
                ? remaining.divide(monthlyAmount, 0, RoundingMode.CEILING).intValue()
                : 999;

        // Label et description selon la méthode
        String label;
        String description;

        if (method == SavingMethod.SURPLUS) {
            BigDecimal surplus = revenuMoyen.subtract(depensesMoyennes)
                    .max(BigDecimal.ZERO);
            label = "Épargne sur surplus";
            description = String.format(
                    "Tu gagnes %s FCFA et dépenses %s FCFA/mois. " +
                            "Ton surplus disponible est de %s FCFA/mois. " +
                            "Objectif atteint en %d mois.",
                    revenuMoyen.toPlainString(),
                    depensesMoyennes.toPlainString(),
                    surplus.toPlainString(),
                    monthsToGoal
            );
        } else {
            label = "Règle des 20%";
            description = String.format(
                    "20%% de ton revenu de %s FCFA = %s FCFA/mois. " +
                            "Objectif atteint en %d mois.",
                    revenuMoyen.toPlainString(),
                    monthlyAmount.toPlainString(),
                    monthsToGoal
            );
        }

        return SavingMethodSuggestion.builder()
                .method(method)
                .methodLabel(label)
                .monthlyAmount(monthlyAmount)
                .monthsToGoal(monthsToGoal)
                .description(description)
                .build();
    }

    // ===== UPDATE DEPUIS REQUEST =====
    public static void updateFromRequest(SavingGoal goal, SavingGoalRequest request) {
        if (request.getTitre() != null)
            goal.setTitre(request.getTitre());

        if (request.getTargetAmount() != null)
            goal.setTargetAmount(request.getTargetAmount());

        if (request.getDeadline() != null)
            goal.setDeadline(request.getDeadline());
    }
}
