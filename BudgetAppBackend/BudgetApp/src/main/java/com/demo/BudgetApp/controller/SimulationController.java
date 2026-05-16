package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.response.SimulationResponse;
import com.demo.BudgetApp.service.SimulationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/simulation")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class SimulationController {
    private final SimulationService simulationService;


    @PostMapping("/transfer")
    public SimulationResponse simulateTransfer(

            @RequestParam Long userId,

            @RequestParam String operator,

            @RequestParam String phoneNumber,

            @RequestParam BigDecimal amount,

            @RequestParam(required = false)
            String motif
    ) {

        return simulationService.simulateTransfer(
                userId,
                operator,
                phoneNumber,
                amount,
                motif
        );
    }
}

