package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.request.TransactionRequest;
import com.demo.BudgetApp.dto.response.DashboardResponse;
import com.demo.BudgetApp.dto.response.TransactionResponse;
import com.demo.BudgetApp.mapper.TransactionMapper;
import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.service.CategoryService;
import com.demo.BudgetApp.service.TransactionService;
import com.demo.BudgetApp.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserService userService;
    private final CategoryService categoryService;
    private final TransactionMapper transactionMapper;

    //Créer une transaction
    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(@RequestParam Long userId, @Valid @RequestBody TransactionRequest request) {
        log.info("Create Transaction for user {} : {} ",userId, request.getLabel());

        // Récupérer l'utilisateur
        User user = resolveUser(userId);

        // Récupérer ou deviner la catégorie
        Category category = resolveCategory(request.getCategoryId());

        //Convertir le dto en entity
        Transaction transaction = transactionMapper.toEntity(request, user, category);

        //Sauvegarde
        Transaction saved = transactionService.createTransaction(transaction);

        //  Entity → Response
        TransactionResponse response = transactionMapper.toResponse(saved);

        log.info("✅ [CREATE] Transaction créée (ID: {}, Catégorie: {})",
                saved.getId(),
                saved.getCategory() != null ? saved.getCategory().getName() : "Aucune");

        return  ResponseEntity.status(HttpStatus.CREATED).body(response);
    }


    //Récuperer tous les transactions d'un utilisateur
    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getTransactionsForUser(@RequestParam Long userId) {
        log.info("Get Transactions for user {} ",userId);

        List<TransactionResponse> response = transactionService
                .getTransactionsForUser(userId)
                .stream()
                .map(transactionMapper::toResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }


    //Récupérer les transactions nentre deux dates
    @GetMapping("/period")
    public ResponseEntity<List<TransactionResponse>> getTransactionsByPeriod(
            @RequestParam Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate ) {

        log.info("Get Transactions for for user {} between {} and {}",userId,startDate,endDate);

        List<TransactionResponse> response = transactionService
                .getTransactionsForUserBetweenDates(userId, startDate, endDate)
                .stream()
                .map(transactionMapper::toResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }


    //Mettre à jour une transaction
    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody TransactionRequest request,
            @RequestParam Long userId
    ) {
        log.info("Update transaction {}", id);

        //  Vérifier utilisateur
        User user = resolveUser(userId);

        // Récupérer transaction existante
        Transaction existing = transactionService.getTransactionById(id)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found"));

        // Sécurité : vérifier appartenance
        if (!existing.getUser().getId().equals(userId)) {
            throw new SecurityException("Unauthorized transaction update");
        }

        // 4️⃣ Catégorie
        Category category = resolveCategory(request.getCategoryId());

        // 5️⃣ Mise à jour contrôlée
        existing.setLabel(request.getLabel());
        existing.setAmount(request.getAmount());
        existing.setType(request.getType());
        existing.setDate(request.getDate());
        existing.setIsSimulated(request.getIsSimulated());
        existing.setCategory(category);

        Transaction updated = transactionService.updateTransaction(id, existing);

        return ResponseEntity.ok(transactionMapper.toResponse(updated));
    }


    //Supprimer une transaction
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable Long id, @RequestParam Long userId) {
        log.info("Delete transaction {}", id);

        transactionService.deleteTransaction(id);

        return ResponseEntity.noContent().build();
    }


    private User resolveUser(Long userId){
        return userService.getUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private Category resolveCategory(Long categoryId){
        if (categoryId != null) {
            return categoryService.getCategoryById(categoryId)
                    .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        }
        return null;
    }
}


