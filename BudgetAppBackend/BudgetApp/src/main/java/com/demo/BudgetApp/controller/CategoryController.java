package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.request.CategoryRequest;
import com.demo.BudgetApp.dto.response.CategoryResponse;
import com.demo.BudgetApp.mapper.CategoryMapper;
import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.service.CategoryService;
import com.demo.BudgetApp.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class CategoryController {

    private final CategoryService categoryService;
    private final CategoryMapper categoryMapper;
    private final UserService userService;


    // Récupérer les catégories système
    @GetMapping("/system")
    public ResponseEntity<List<CategoryResponse>> getSystemCategories() {
        log.info("Get system categories");

        List<CategoryResponse> response = categoryService
                .getSystemCategories()
                .stream()
                .map(categoryMapper::toResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    //  Récupérer les catégories accessibles par un utilisateur
    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getUserCategories(
            @RequestParam Long userId
    ) {
        log.info("Get categories for user {}", userId);

        List<CategoryResponse> response = categoryService
                .getCategoriesForUser(userId)
                .stream()
                .map(categoryMapper::toResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }



    //  Créer une catégorie utilisateur
    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CategoryRequest request,
            @RequestParam Long userId
    ) {
        log.info("Create category {}", request.getName());

        Category category = categoryMapper.toEntity(request);

        User user = new User();
        user.setId(userId);
        category.setUser(user);

        Category savedCategory = categoryService.createUserCategory(category);

        CategoryResponse response = categoryMapper.toResponse(savedCategory);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }


    //  Mettre à jour une catégorie
    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request,
            @RequestParam Long userId
    ) {
        log.info("Update category {}", id);

        Category existing = categoryService.getCategoryById(id)
                .orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));

        if (existing.getUser() == null || !existing.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Category updatedCategory = categoryMapper.toEntity(request);
        Category result = categoryService.updateCategory(id, updatedCategory);
        CategoryResponse response = categoryMapper.toResponse(result);

        return ResponseEntity.ok(response);
    }

    // Supprimer une catégorie
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(
            @PathVariable Long id,
            @RequestParam Long userId
    ) {
        log.info("Delete category {} for user {}", id, userId);

        Category existing = categoryService.getCategoryById(id)
                .orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));

        if (existing.getUser() == null || !existing.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .build(); // On ne peut pas supprimer une catégorie système
        }

        categoryService.deleteCategory(id);

        return ResponseEntity.noContent().build();
    }
}
