package com.demo.BudgetApp.repository;

import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.model.enums.TypeCategorie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category,Long> {

    // Recherche par nom (pour l'IA)
    Optional<Category> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    // Toutes les catégories système
    List<Category> findByType(TypeCategorie type);

    // Catégories accessibles
    @Query("SELECT c FROM Category c Where c.type = 'SYSTEME' OR c.user.id = :userId")
    List<Category> findAccessibleByUser(@Param("userId") Long userId);

}
