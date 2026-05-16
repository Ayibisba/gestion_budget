package com.demo.BudgetApp.model;

import com.demo.BudgetApp.model.enums.SavingMethod;
import com.demo.BudgetApp.model.enums.SavingStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.Id;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "saving_goals")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavingGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titre;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal targetAmount;

    @Column(nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal currentAmount = BigDecimal.ZERO;

    // Montant mensuel suggéré selon la méthode choisie
    @Column(precision = 15, scale = 2)
    private BigDecimal monthlyAmount;

    @Enumerated(EnumType.STRING)
    private SavingMethod method;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SavingStatus status = SavingStatus.INPROGRESS;

    private LocalDate deadline;

    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Historique des versements
    @OneToMany(mappedBy = "savingGoal",
            cascade = CascadeType.ALL,
            orphanRemoval = true)
    @Builder.Default
    private List<SavingDeposit> deposits = new ArrayList<>();
}
