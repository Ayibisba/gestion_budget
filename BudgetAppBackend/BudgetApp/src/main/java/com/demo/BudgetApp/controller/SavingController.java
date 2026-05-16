package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.request.SavingDepositRequest;
import com.demo.BudgetApp.dto.request.SavingGoalRequest;
import com.demo.BudgetApp.dto.response.SavingGoalResponse;
import com.demo.BudgetApp.dto.response.SavingMethodSuggestion;
import com.demo.BudgetApp.model.enums.SavingMethod;
import com.demo.BudgetApp.service.SavingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/savings")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins ="*")
@Tag(name = "Savings", description = "Saving goals management")
public class SavingController {

    private final SavingService savingService;


    @PostMapping
    @Operation(summary = "Create a saving goal")
    public ResponseEntity<SavingGoalResponse> create(@Valid @RequestBody SavingGoalRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savingService.createGoal(request));
    }


    @GetMapping("/user/{userId}")
    @Operation(summary = "Get all saving goals for a user")
    public ResponseEntity<List<SavingGoalResponse>> getAll(
            @PathVariable Long userId) {
        return ResponseEntity.ok(savingService.getGoals(userId));
    }

    @PutMapping("/{goalId}")
    @Operation(summary = "Update a saving goal")
    public ResponseEntity<SavingGoalResponse> update(
            @PathVariable Long goalId,
            @Valid @RequestBody SavingGoalRequest request) {
        return ResponseEntity.ok(savingService.updateGoal(goalId, request));
    }

    @DeleteMapping("/{goalId}")
    @Operation(summary = "Abandon a saving goal")
    public ResponseEntity<Void> delete(
            @PathVariable Long goalId) {
        savingService.deleteGoal(goalId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{goalId}/deposit")
    @Operation(summary = "Add a deposit to a saving goal")
    public ResponseEntity<SavingGoalResponse> deposit(
            @PathVariable Long goalId,
            @Valid @RequestBody SavingDepositRequest request) {
        return ResponseEntity.ok(savingService.addDeposit(goalId, request));
    }

    @GetMapping("/{goalId}/methods")
    @Operation(summary = "Get the 2 suggested saving methods")
    public ResponseEntity<List<SavingMethodSuggestion>> getMethods(
            @PathVariable Long goalId,
            @RequestParam Long userId) {
        return ResponseEntity.ok(savingService.suggestMethods(goalId, userId));
    }

    @PatchMapping("/{goalId}/method")
    @Operation(summary = "Choose a saving method")
    public ResponseEntity<SavingGoalResponse> chooseMethod(
            @PathVariable Long goalId,
            @RequestParam SavingMethod method,
            @RequestParam BigDecimal monthlyAmount) {
        return ResponseEntity.ok(
                savingService.chooseMethod(goalId, method, monthlyAmount));
    }
}
