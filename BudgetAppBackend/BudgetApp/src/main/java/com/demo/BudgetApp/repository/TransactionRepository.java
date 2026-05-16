package com.demo.BudgetApp.repository;

import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.model.enums.TypeTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction,Long> {

    // Toutes les transactions d'un utilisateur
    List<Transaction> findByUserIdOrderByDateDesc(Long userId);


    @Query("SELECT t FROM Transaction t " +
            "LEFT JOIN FETCH t.category " +
            "WHERE t.user.id = :userId " +
            "ORDER BY t.date DESC")
            List<Transaction> findByUserIdWithCategoryOrderByDateDesc(@Param("userId") Long userId);



    // Transactions entre deux dates
    List<Transaction> findByUserIdAndDateBetweenOrderByDateDesc(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Transactions d'une catégorie pour un utilisateur
    List<Transaction> findByCategoryIdAndUserId(Long categoryId, Long userId);

    // Total des revenus
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
            "WHERE t.user.id = :userId AND t.type = 'REVENU'")
    BigDecimal sumRevenus(@Param("userId") Long userId);


    // Total dépenses
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
            "WHERE t.user.id = :userId AND t.type = 'DEPENSE'")
    BigDecimal sumDepenses(@Param("userId") Long userId);


    // Répartition par catégorie pour un utilisateur et un type (REVENU ou DEPENSE)
    @Query("SELECT t.category.name, SUM(t.amount) FROM Transaction t " +
            "WHERE t.user.id = :userId AND t.type = :type " +
            "GROUP BY t.category.name")
    List<Object[]> repartitionParCategory(
            @Param("userId") Long userId,
            @Param("type") TypeTransaction type
    );

    // 10 dernières transactions d'un utilisateur
    List<Transaction> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);


    List<Transaction> findByUserIdAndCreatedAtAfterOrderByCreatedAtDesc(Long userId, LocalDateTime since);
}