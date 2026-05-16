package com.demo.BudgetApp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users",
        indexes = { @Index(name = "idx_user_email", columnList = "email"),
        @Index(name = "idx_user_active", columnList = "active")})

@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Getter
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "the name is required")
    @Size(min = 2, max = 50)
    @Column(nullable = false, length = 50)
    private String lastName;

    @NotBlank(message = "the name is required")
    @Size(min = 2, max = 50)
    @Column(nullable = false, length = 50)
    private String firstName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email invalid")
    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @NotBlank(message = "password is required")
    @Size(min = 6)
    @Column(nullable = false)
    @JsonIgnore
    private String password;

    @NotBlank(message = "phone is  required")
    @Column(nullable = false, length = 20)
    private String phone;



    // ===== MÉTADONNÉES =====
    @Column(name = "date_inscription",nullable = false, updatable = false)
    private LocalDateTime createdAt;


    private LocalDateTime lastLogin;

    @Column(nullable = false)
    @Builder.Default
    private Boolean active = true;


    //RELATIONS
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @Builder.Default
    private List<Transaction> transactions = new ArrayList<>();


    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @Builder.Default
    private List<Category> customCategories = new ArrayList<>();


    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @Builder.Default
    private List<UserCategoryPreference> preferences = new ArrayList<>();


    //MÉTHODE AUTO-APPELÉE AVANT INSERT
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.active = true;
    }

    // ===== MÉTHODES UTILITAIRES =====
    public String getFullName() {
        return firstName + " " + lastName;
    }

    public void updateLastLogin() {
        this.lastLogin = LocalDateTime.now();
    }

    // ===== EQUALS & HASHCODE =====
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof User)) return false;
        User user = (User) o;
        return email != null && email.equals(user.email);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}