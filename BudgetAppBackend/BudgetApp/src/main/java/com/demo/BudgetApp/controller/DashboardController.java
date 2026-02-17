package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.response.DashboardResponse;
import com.demo.BudgetApp.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
@Tag(name = "Dashboard", description = "Tableau de bord utilisateur")
public class DashboardController {

    private final TransactionService transactionService;

    /**
     * Récupère le dashboard complet d'un utilisateur
     * @param userId ID de l'utilisateur
     * @return Dashboard avec soldes, catégories, transactions et stats IA
     */
    @Operation(
            summary = "Récupérer le dashboard",
            description = "Retourne les statistiques complètes : soldes, dépenses par catégorie, dernières transactions, performance IA"
    )
    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard(@RequestParam Long userId) {
        log.info("📊 [DASHBOARD-CONTROLLER] Requête pour utilisateur {}", userId);

        DashboardResponse dashboard = transactionService.getDashBoard(userId);

        return ResponseEntity.ok(dashboard);
    }
}