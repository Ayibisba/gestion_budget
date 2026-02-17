package com.demo.BudgetApp.dto.response;

import com.demo.BudgetApp.model.enums.TypeTransaction;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class TransactionResponse {
    private Long id;
    private String label;
    private BigDecimal amount;
    private LocalDate date;
    private TypeTransaction type;
    private Boolean isSimulated;
    private Double confidenceScore;

    private Long categoryId;
    private String categoryName;
    private String categoryIcon;
    private String categoryColor;
}
