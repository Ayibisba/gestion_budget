package com.demo.BudgetApp.dto.response;

import com.demo.BudgetApp.model.enums.SavingMethod;
import com.demo.BudgetApp.model.enums.SavingStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class SavingGoalResponse {

    private Long id;
    private String titre;
    private BigDecimal targetAmount;
    private BigDecimal currentAmount;
    private BigDecimal monthlyAmount;
    private SavingMethod method;
    private String methodLabel;
    private SavingStatus status;
    private LocalDate deadline;
    private LocalDateTime createdAt;

    // Calculés automatiquement
    private int progressPercent;      // 0 à 100
    private BigDecimal remainingAmount;
    private int monthsRemaining;

    // Historique des versements
    private List<SavingDepositResponse> deposits;
}
