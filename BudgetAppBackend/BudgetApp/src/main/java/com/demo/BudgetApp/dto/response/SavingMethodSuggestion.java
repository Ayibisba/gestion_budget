package com.demo.BudgetApp.dto.response;

import com.demo.BudgetApp.model.enums.SavingMethod;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class SavingMethodSuggestion {

    private SavingMethod method;
    private String methodLabel;
    private BigDecimal monthlyAmount;
    private int monthsToGoal;
    private String description;
}
