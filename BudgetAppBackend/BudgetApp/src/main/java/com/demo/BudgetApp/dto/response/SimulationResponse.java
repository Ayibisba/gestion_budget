package com.demo.BudgetApp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimulationResponse {

    private boolean success;

    private String message;

    private String reference;

    private String operator;

    private String phoneNumber;

    private BigDecimal amount;

    private String motif;

    private Long transactionId;


    public static SimulationResponse success(
            String reference,
            String operator,
            String phoneNumber,
            BigDecimal amount,
            String motif,
            Long transactionId
    ) {

        return SimulationResponse.builder()
                .success(true)
                .message("Transaction simulée avec succès")
                .reference(reference)
                .operator(operator)
                .phoneNumber(phoneNumber)
                .amount(amount)
                .motif(motif)
                .transactionId(transactionId)
                .build();
    }



    public static SimulationResponse failure(String message) {

        return SimulationResponse.builder()
                .success(false)
                .message(message)
                .build();
    }
}