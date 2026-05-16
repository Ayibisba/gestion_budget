package com.demo.BudgetApp.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ClassifyResponse {
    private Long categoryId;
    private String categoryName;
    private double confidenceScore;
    private long confidencePercent;
    private String method;
    private boolean isHighConfidence;
}
