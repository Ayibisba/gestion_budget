package com.demo.BudgetApp.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "app.ia")
public class IASettings {
    private double keywordThreshold = 0.95;
    private double historyThreshold = 0.80;
    private double similarityThreshold = 0.40;
    private int historyLookbackDays = 30;
    private boolean enableLearning = true;
}
