package com.demo.BudgetApp.service;

import com.demo.BudgetApp.dto.response.DashboardResponse;
import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.model.enums.TypeTransaction;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionService {

    Transaction createTransaction(Transaction transaction);

    Transaction updateTransaction(Long id,Transaction updatedTransaction);

    void deleteTransaction(Long id);

    Optional<Transaction> getTransactionById(Long id);

    List<Transaction> getTransactionsForUser(Long userId);

    List<Transaction> getTransactionsForUserBetweenDates(Long userId, LocalDate startDate, LocalDate endDate);

    BigDecimal getTotalRevenue(Long userId);

    BigDecimal getTotalExpenses(Long userId);

    List<Object[]> getCategoryDistribution(Long userId, TypeTransaction type);

    List<Transaction> getTransactionsByCategoryForUser(Long userId, Long categoryId);

    /**
     * Récupère les données du dashboard utilisateur
     * @param userId ID de l'utilisateur
     * @return Dashboard avec solde, dépenses par catégorie, dernières transactions et stats IA
     */
    DashboardResponse getDashBoard(Long userId);
}

