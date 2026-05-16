package com.demo.BudgetApp.model;


import com.demo.BudgetApp.model.enums.TypeTransaction;
import jakarta.persistence.*;
import lombok.*;
import com.demo.BudgetApp.model.enums.TypeCategorie;

@Entity
@Table(name = "categories")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(length = 50)
    private String icon;

    @Column(length = 20)
    private String color;

    @Column( length = 200)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeCategorie type;

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", length = 20)
    private TypeTransaction transactionType;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isActiveByDefault = true;

    // ===== RELATIONS =====
    // Si UTILISATEUR → référence au créateur
    // Si SYSTEME → null
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    //METHODES UTILITAIRES
    public  boolean isEditable(){
        return type == TypeCategorie.UTILISATEUR;
    }

    public boolean isSystem(){
        return type == TypeCategorie.SYSTEME;
    }

}
