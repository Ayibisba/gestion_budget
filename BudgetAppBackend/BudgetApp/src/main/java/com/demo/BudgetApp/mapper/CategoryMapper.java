package com.demo.BudgetApp.mapper;

import com.demo.BudgetApp.dto.request.CategoryRequest;
import com.demo.BudgetApp.dto.response.CategoryResponse;
import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.enums.TypeCategorie;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {
    //DTO (Request) → Entity
    public  Category toEntity(CategoryRequest request) {
        if (request == null) return null;

        return Category.builder()
                .name(request.getName())
                .description(request.getDescription())
                .icon(request.getIcon())
                .color(request.getColor())
                .type(TypeCategorie.UTILISATEUR)
                .build();
    }

    public  CategoryResponse toResponse(Category category) {
        if (category == null) return null;
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .icon(category.getIcon())
                .color(category.getColor())
                .type(category.getType())
                .isEditable(category.getType() == TypeCategorie.UTILISATEUR)
                .transactionType(category.getTransactionType() != null
                        ? category.getTransactionType().name()
                        : null)
                .build();
    }
}
