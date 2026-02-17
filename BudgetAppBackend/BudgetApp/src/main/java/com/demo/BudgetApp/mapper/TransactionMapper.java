package com.demo.BudgetApp.mapper;

import com.demo.BudgetApp.dto.request.TransactionRequest;
import com.demo.BudgetApp.dto.response.TransactionResponse;
import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.model.User;
import org.springframework.stereotype.Component;

@Component
public class TransactionMapper {

    // RequestDTO → Entity
    public  Transaction toEntity(TransactionRequest request, User user, Category category) {
        if (request == null) return null;

        return Transaction.builder()
                .label(request.getLabel())
                .amount(request.getAmount())
                .type(request.getType())
                .date(request.getDate())
                .isSimulated(request.getIsSimulated())
                .user(user)
                .category(category)
                .build();

    }

    // Entity → ResponseDTO
    public  TransactionResponse toResponse(Transaction transaction) {
        if (transaction == null) return null;

        Category category = transaction.getCategory();

        return TransactionResponse.builder()
                .id(transaction.getId())
                .label(transaction.getLabel())
                .amount(transaction.getAmount())
                .date(transaction.getDate())
                .type(transaction.getType())
                .isSimulated(transaction.getIsSimulated())
                .confidenceScore(transaction.getConfidenceScore())

                // catégorie (sécurisée)
                .categoryId(category != null ? category.getId() : null)
                .categoryName(category != null ? category.getName() : null)
                .categoryIcon(category != null ? category.getIcon() : null)
                .categoryColor(category != null ? category.getColor() : null)

                .build();

    }

}
