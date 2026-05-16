package com.demo.BudgetApp.config;

import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.enums.TypeCategorie;
import com.demo.BudgetApp.model.enums.TypeTransaction;
import com.demo.BudgetApp.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final CategoryRepository categoryRepository;

    @Bean
    CommandLineRunner initCategories() {
        return args -> {
            // ── DÉPENSES ──
            save("Alimentation",       TypeTransaction.DEPENSE);
            save("Transport",          TypeTransaction.DEPENSE);
            save("Santé",              TypeTransaction.DEPENSE);
            save("Logement",           TypeTransaction.DEPENSE);
            save("Télécommunications", TypeTransaction.DEPENSE);
            save("Loisirs",            TypeTransaction.DEPENSE);
            save("Éducation",          TypeTransaction.DEPENSE);
            save("Vêtements",          TypeTransaction.DEPENSE);


            // ── REVENUS ──
            save("Salaire",            TypeTransaction.REVENU);
            };
    }

    private void save(String name, TypeTransaction transactionType) {
        if (!categoryRepository.existsByNameIgnoreCase(name)) {
            categoryRepository.save(
                    Category.builder()
                            .name(name)
                            .description("")
                            .type(TypeCategorie.SYSTEME)
                            .transactionType(transactionType)
                            .isActiveByDefault(true)
                            .build()
            );
        }
    }
}