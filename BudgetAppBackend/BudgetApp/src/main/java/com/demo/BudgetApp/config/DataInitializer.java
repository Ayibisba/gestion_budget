package com.demo.BudgetApp.config;

import com.demo.BudgetApp.model.Category;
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
    CommandLineRunner initCategories(){
        return args -> {
            List<String> defaultCategories = List.of(
                    "Alimentation",
                    "Transport",
                    "Santé",
                    "Logement",
                    "Télécommunications",
                    "Loisirs",
                    "Éducation",
                    "Vêtements",
                    "Autre"
            );

            for (String name : defaultCategories) {
                if (!categoryRepository.existsByNameIgnoreCase(name)) {
                    categoryRepository.save(
                            Category.builder()
                                    .name(name)
                                    .build()
                    );
                }
            }
        };
    }
}
