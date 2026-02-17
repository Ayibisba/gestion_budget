package com.demo.BudgetApp.repository;

import com.demo.BudgetApp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User,Long> {

    // Recherche par email (pour login)
    Optional<User> findByEmail(String email);

    // Vérifie si email existe (pour inscription)
    boolean existsByEmail(String email);
}
