package com.demo.BudgetApp.service.impl;

import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.model.enums.TypeCategorie;
import com.demo.BudgetApp.repository.CategoryRepository;
import com.demo.BudgetApp.service.CategoryService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;


@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CategoryServiceImpl  implements CategoryService {

    private final CategoryRepository categoryRepository;

    @Override
    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    @Override
    public List<Category> getSystemCategories() {
        return categoryRepository.findByType( TypeCategorie.SYSTEME);
    }


    @Override
    public List<Category> getCategoriesForUser(Long userId) {
        return categoryRepository.findAccessibleByUser(userId);
    }

    @Override
    public Category createUserCategory(Category category) {

        if (existsByName(category.getName())) {
            throw new IllegalArgumentException("Catégorie déjà existante");
        }

        category.setType(TypeCategorie.UTILISATEUR);

        return categoryRepository.save(category);
    }


    @Override
    public Optional<Category> findByName(String name) {
        return categoryRepository.findByNameIgnoreCase(name);
    }


    @Override
    public boolean existsByName(String name) {
        return categoryRepository.existsByNameIgnoreCase(name);
    }

//
//    @Override
//    public Category updateCategory(Long id, Category updatedCategory) {
//        Category category = categoryRepository.findById(id)
//                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
//
//        if (category.isSystem()) {
//            throw new IllegalArgumentException("System  categories cannot be modified");
//        }
//
//        if (updatedCategory.getName() != null) {category.setName(updatedCategory.getName());}
//        if (updatedCategory.getDescription() != null) {category.setDescription(updatedCategory.getDescription());}
//        if (updatedCategory.getColor() != null) {category.setColor(updatedCategory.getColor());}
//        if (updatedCategory.getIcon() != null) {category.setIcon(updatedCategory.getIcon());}
//
//        return categoryRepository.save(category);
//    }
//
//
//    @Override
//    public void deleteCategory(Long id) {
//        Category category = categoryRepository.findById(id)
//                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
//
//        if (category.isSystem()) {
//            throw new IllegalArgumentException("System categories cannot be deleted");
//        }
//         categoryRepository.delete(category);
//
//    }
}
