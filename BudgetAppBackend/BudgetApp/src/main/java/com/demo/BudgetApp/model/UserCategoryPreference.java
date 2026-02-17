package com.demo.BudgetApp.model;

import jakarta.persistence.*;
import jakarta.persistence.UniqueConstraint;
import lombok.*;

@Entity
@Table(
        name = "user_category_preferences",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"user_id","category_id"})
        }
)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCategoryPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(nullable = false)
    private Boolean active;
}
