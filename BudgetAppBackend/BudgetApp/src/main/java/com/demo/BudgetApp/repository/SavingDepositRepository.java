package com.demo.BudgetApp.repository;

import com.demo.BudgetApp.model.SavingDeposit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SavingDepositRepository extends JpaRepository<SavingDeposit,Long> {
    List<SavingDeposit> findBySavingGoalIdOrderByDateDesc(Long savingGoalId);

}
