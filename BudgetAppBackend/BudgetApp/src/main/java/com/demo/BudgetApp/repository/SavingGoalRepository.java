package com.demo.BudgetApp.repository;

import com.demo.BudgetApp.model.SavingGoal;
import com.demo.BudgetApp.model.enums.SavingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SavingGoalRepository  extends JpaRepository<SavingGoal,Long> {
    List<SavingGoal> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<SavingGoal> findByUserIdAndStatus(Long userId, SavingStatus status);
}
