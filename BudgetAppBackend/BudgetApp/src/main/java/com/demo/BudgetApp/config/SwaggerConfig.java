package com.demo.BudgetApp.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.Components;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Budget App API - Gestion de Budget avec IA")
                        .version("1.0.0")
                        .description("""
                                ## API de gestion de budget avec classification intelligente
                                
                                Cette API permet de :
                                - 💰 Gérer des transactions (revenus/dépenses)
                                - 🤖 Classification automatique par IA (Levenshtein + ML)
                                - 📊 Catégorisation intelligente
                                - 👤 Authentification JWT
                                - 📱 Simulation Mobile Money
                                
                                **Projet de mémoire - 2026**
                                """)
                        .contact(new Contact()
                                .name("Ayibis")
                                .email("nene23doucoure@gmail.com")
                        )
                )
                .addSecurityItem(new SecurityRequirement().addList("Bearer Authentication"))
                .components(new Components()
                        .addSecuritySchemes("Bearer Authentication",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Entrez votre token JWT (obtenu via /api/auth/login)")
                        )
                );
    }
}
