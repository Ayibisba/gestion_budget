package com.demo.BudgetApp.dto.request;

import com.demo.BudgetApp.model.enums.TypeTransaction;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionRequest {

    @NotBlank
    private String label;

    @NotNull
    @Positive
    private BigDecimal amount;

    @NotNull
    private TypeTransaction type;

    private LocalDate date;

    private Long categoryId;

    private Boolean isSimulated;
}
