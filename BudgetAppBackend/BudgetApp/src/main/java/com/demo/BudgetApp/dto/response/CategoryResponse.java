package com.demo.BudgetApp.dto.response;

import com.demo.BudgetApp.model.enums.TypeCategorie;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CategoryResponse {
    private Long id;
    private String name;
    private String description;
    private String color;
    private String icon;
    private TypeCategorie type;
    private String transactionType;
    private Boolean isEditable;
}
