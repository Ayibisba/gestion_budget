package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.request.ClassifyRequest;
import com.demo.BudgetApp.dto.response.ClassifyResponse;
import com.demo.BudgetApp.service.ia.ClassificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class AiController {

    private final ClassificationService classificationService;

    @PostMapping("/classify")
    public ResponseEntity<ClassifyResponse> classify(
            @Valid @RequestBody ClassifyRequest request) {

        log.info("[AI] Classification: '{}'", request.getLabel());

        ClassificationService.CategoryPrediction prediction =
                classificationService.predictCategory(
                        request.getLabel(),
                        request.getUserId()
                );

        ClassifyResponse response = ClassifyResponse.builder()
                .categoryId(prediction.category().getId())
                .categoryName(prediction.category().getName())
                .confidenceScore(prediction.confidenceScore())
                .confidencePercent(Math.round(prediction.confidenceScore() * 100))
                .method(prediction.method())
                .isHighConfidence(prediction.confidenceScore() >= 0.80)
                .build();

        log.info("[AI-CTRL] Résultat: {} ({}%)",
                response.getCategoryName(),
                response.getConfidencePercent());

        return ResponseEntity.ok(response);
}
}
