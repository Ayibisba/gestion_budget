package com.demo.BudgetApp.service;

import com.demo.BudgetApp.dto.response.SimulationResponse;

import java.math.BigDecimal;

public interface SimulationService {

    SimulationResponse simulateTransfer(
            Long userId,
            String operator,
            String phoneNumber,
            BigDecimal amount,
            String motif
    );
}