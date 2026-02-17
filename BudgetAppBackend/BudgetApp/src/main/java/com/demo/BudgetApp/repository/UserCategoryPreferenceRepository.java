package com.demo.BudgetApp.repository;

import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.UserCategoryPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserCategoryPreferenceRepository extends JpaRepository<UserCategoryPreference, Long> {

    // Préférences d'un user
    List<UserCategoryPreference> findByUserId(Long userId);

    // Préférence spécifique user + catégorie
    Optional<UserCategoryPreference> findByUserIdAndCategoryId(Long userId, Long categoryId);

    @Query("""
        SELECT p.category
        FROM UserCategoryPreference p
        WHERE p.user.id = :userId
          AND p.active = true
    """)
    List<Category> findActiveCategoriesByUserId(Long userId);
}
