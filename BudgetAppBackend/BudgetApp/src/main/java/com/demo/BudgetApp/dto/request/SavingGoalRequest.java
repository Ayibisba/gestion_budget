package com.demo.BudgetApp.dto.request;


import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class SavingGoalRequest {

    @NotBlank(message = "Le titre est obligatoire")
    private String titre;

    @NotNull(message = "Le montant cible est obligatoire")
    @DecimalMin(value = "1000.0", message = "Montant minimum 1 000 FCFA")
    private BigDecimal targetAmount;

    @Future(message = "La date doit être dans le futur")
    private LocalDate deadline;

    @NotNull(message = "L'utilisateur est obligatoire")
    private Long userId;
}
