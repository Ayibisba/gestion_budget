package com.demo.BudgetApp.dto.request;


import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class SavingDepositRequest {
    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "100.0", message = "Montant minimum 100 FCFA")
    private BigDecimal amount;

    private String note;
}
