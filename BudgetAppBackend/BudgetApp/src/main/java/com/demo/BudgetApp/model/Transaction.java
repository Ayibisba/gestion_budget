package com.demo.BudgetApp.model;

import jakarta.persistence.*;
import lombok.*;
import com.demo.BudgetApp.model.enums.TypeTransaction;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions", indexes = {
        @Index(name = "idx_user_date", columnList = "user_id, date"),
        @Index(name = "idx_category", columnList = "category_id")
})
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String label;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;


    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeTransaction type;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isSimulated = false;

    @Column
    private Double confidenceScore;


    // ===== RELATIONS =====
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = true)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;


    // ===== CALLBACK JPA =====
    @PrePersist
    protected void onCreate() {
        if (date == null) {
            date = LocalDate.now();
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (isSimulated == null) {
            isSimulated = false;
        }
    }


    // MÉTHODES UTILITAIRES
    public BigDecimal calculateBalanceImpact(){
        return type == TypeTransaction.REVENU ? amount : amount.negate();
    }

    //Vérifie si la transaction est récente (7 derniers jours)
    public boolean isRecent() {
        return  date.isAfter(LocalDate.now().minusDays(7));
    }

}
