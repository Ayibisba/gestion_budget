package com.demo.BudgetApp.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class SavingDepositResponse {
    private Long id;
    private BigDecimal amount;
    private LocalDate date;
    private String note;
}
