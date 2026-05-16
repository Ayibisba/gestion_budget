package com.demo.BudgetApp.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ClassifyRequest {
    @NotBlank(message = " le libellé est obligatoire")
    private String label;
    private Long userId;
}
