package com.demo.BudgetApp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardResponse {

    //Totaux
    private BigDecimal totalBalance;         // Solde actuel (Revenus - Dépenses)
    private BigDecimal totalRevenu;         // Somme des revenus
    private BigDecimal totalDepense;

    //Réoartition
    private List<CategoryStat> depensesParCategorie;

    //Historique récent
    private List<TransactionResponse> dernieresTransactions;

    //performanceIA
    private Double tauxAutomatisationIA;
    private Integer nombreTransactionsClassifiees;



    //Classe interne simple
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryStat {
        private String categoryName;
        private String categoryIcon;
        private BigDecimal totalAmount;
    }

}
