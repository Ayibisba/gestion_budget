package com.demo.BudgetApp.service;


import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.User;

import java.util.List;
import java.util.Optional;

public interface CategoryService {

    Optional<Category> getCategoryById(Long id);

    List<Category> getSystemCategories();

    List<Category> getCategoriesForUser(Long userId);

    Category createUserCategory(Category category);

    Optional<Category> findByName(String name);

    boolean existsByName(String name);

//    Category updateCategory(Long id, Category updatedcategory);
//
//    void deleteCategory(Long id);
}
