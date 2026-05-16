package com.demo.BudgetApp.service.ia;


import com.demo.BudgetApp.config.IASettings;
import com.demo.BudgetApp.model.Category;
import com.demo.BudgetApp.model.Transaction;
import com.demo.BudgetApp.repository.CategoryRepository;
import com.demo.BudgetApp.repository.TransactionRepository;
import com.demo.BudgetApp.utils.TextSimilarity;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Service d'Intelligence Artificielle pour la classification automatique
 * des transactions selon leur libellé.
 * Combine 3 approches :
 * 1. Système expert (mots-clés prédéfinis)
 * 2. Apprentissage historique (transactions passées)
 * 3. Similarité textuelle (algorithme de Levenshtein)
 */

@Service
@RequiredArgsConstructor
@Slf4j
public class ClassificationService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final IASettings settings;

    // ===== BASE DE CONNAISSANCE  =====
    private static final Map<String, List<String>> KNOWLEDGE_BASE = Map.ofEntries(
            Map.entry("Alimentation", List.of(
                    // Supermarchés
                    "carrefour", "auchan", "casino", "score", "exclusif",
                    // Marchés
                    "marché", "market", "sandaga", "kermel", "tilene", "hlm",
                    // Restaurants
                    "restaurant", "café", "maquis", "dibiterie", "tangana",
                    // Boulangeries
                    "boulangerie", "pain", "patisserie",
                    // Général
                    "courses", "nourriture", "alimentation", "repas"
            )),

            Map.entry("Transport", List.of(
                    // Taxis/VTC
                    "taxi", "uber", "yango", "heetch",
                    // Carburant
                    "total", "shell", "elton", "oilibya", "essence", "gasoil", "carburant",
                    // Transport en commun
                    "bus", "tata", "dem dikk", "car rapide", "ndiaga ndiaye",
                    // Général
                    "transport", "déplacement", "voyage"
            )),

            Map.entry("Santé", List.of(
                    // Pharmacies
                    "pharmacie", "pharmacy", "para",
                    // Établissements
                    "hôpital", "clinique", "hopital", "hospital",
                    // Professionnels
                    "médecin", "docteur", "dentiste", "infirmier",
                    // Produits
                    "médicament", "medicament", "ordonnance",
                    // Général
                    "santé", "health", "soin"
            )),

            Map.entry("Logement", List.of(
                    "loyer", "lover", "location",
                    "eau", "electricity", "électricité", "electricite",
                    "gaz", "bonbonne",
                    "senelec", "sde", "sen eau"
            )),

            Map.entry("Télécommunications", List.of(
                    // Opérateurs
                    "orange", "free", "expresso", "sonatel",
                    // Services
                    "internet", "wifi", "data", "forfait",
                    "crédit", "credit", "recharge", "téléphone", "telephone",
                    "appel", "sms"
            )),

            Map.entry("Loisirs", List.of(
                    "cinéma", "cinema", "theatre",
                    "sport", "gym", "fitness", "stade",
                    "jeu", "gaming", "playstation",
                    "sortie", "concert", "festival", "loisir",
                    "plage", "vacances", "voyage"
            )),

            Map.entry("Éducation", List.of(
                    "école", "ecole", "school",
                    "université", "universite", "fac",
                    "cours", "formation", "apprentissage",
                    "livre", "book", "cahier", "fourniture",
                    "inscription", "scolarité", "scolarite"
            )),

            Map.entry("Vêtements", List.of(
                    "vêtement", "vetement", "habit",
                    "chaussure", "shoe", "basket",
                    "boutique", "shop", "magasin",
                    "mode", "fashion", "textile",
                    "tailor", "tailleur", "couture"
            )),

            Map.entry("Revenu", List.of(
                    "salaire", "paie", "paye", "virement", "dépôt", "depot",
                    "freelance", "mission", "honoraire", "prime", "bonus",
                    "transfert", "om", "wave", "orange money"
            ))

    );


     //predit la catégories avec Cahe
     public CategoryPrediction predictCategory(String label, Long userId) {
         if (label == null || label.isEmpty()) {
             log.warn(" Libellé vide reçu");
             return  new CategoryPrediction(getCategoryByName("Autre"),0.0, "Libellé vide");
         }

         String cleanLabel = label.toLowerCase().trim();
         log.info(" Début de l'analyse pour '{}'", label);
         log.debug("   └─ Libellé nettoyé: '{}'", cleanLabel);

         // ETAPE 1 Recherche par mots-clés
         log.debug("   [1/3] Recherche dans la base de mots-clés...");
         CategoryPrediction keywordMatch = searchByKeywords(cleanLabel);
         if (keywordMatch != null) {
             log.info("Mot-clé détecté -> {} (confiance: {}%)",
                     keywordMatch.category.getName(),
                     Math.round(keywordMatch.confidenceScore * 100));
             return keywordMatch;
         }
         log.debug("   Aucun mot-clé trouvé");

         //Etape 2 Apprentissage des transactions passées de l'utilisateur
         log.debug("   [2/3] Analyse de l'historique utilisateur...");
         CategoryPrediction learnedMatch = searchByHistoricalData(cleanLabel, userId);
         if (learnedMatch != null) {
             log.info(" Apprentissage historique -> {} (confiance: {}%)",
                     learnedMatch.category.getName(),
                     Math.round(learnedMatch.confidenceScore * 100));

             return learnedMatch;
         }
         log.debug("   Pas de correspondance dans l'historique");

         //Etape 3 Similarité avec les noms de catégories
         log.debug("   [3/3] Calcul de similarité avec les catégories...");
         CategoryPrediction similarityMatch = searchBySimilarity(cleanLabel);
         if (similarityMatch != null) {
             log.info("Similarité détectée -> {} (confiance: {}%)",
                     similarityMatch.category.getName(),
                     Math.round(similarityMatch.confidenceScore * 100));
             return similarityMatch;
         }
         log.debug("   Similarité insuffisante");

         // FALLBACK : Catégorie par défaut
         log.warn("Classification impossible pour '{}', retour par défaut", label);
         return new CategoryPrediction(
                 getCategoryByName("Autre"),0.1, "Aucune correspondance");

     }


    // ========== MÉTHODE 1 : RECHERCHE PAR MOTS-CLÉS ==========
    private CategoryPrediction searchByKeywords(String label) {
        // Découpe le libellé en mots individuels
        String[] words = label.split("[\\s,;.!?'-]+");

        for (Map.Entry<String, List<String>> entry : KNOWLEDGE_BASE.entrySet()) {
            for (String keyword : entry.getValue()) {

                // Keyword simple (un mot) → comparaison mot par mot
                if (!keyword.contains(" ")) {
                    for (String word : words) {
                        if (word.equals(keyword)) {
                            Category category = getCategoryByName(entry.getKey());
                            return new CategoryPrediction(
                                    category,
                                    settings.getKeywordThreshold(),
                                    "Mot-clé : " + keyword
                            );
                        }
                    }
                } else {
                    // Keyword composé (ex: "dem dikk") → on garde contains
                    if (label.contains(keyword)) {
                        Category category = getCategoryByName(entry.getKey());
                        return new CategoryPrediction(
                                category,
                                settings.getKeywordThreshold(),
                                "Mot-clé : " + keyword
                        );
                    }
                }
            }
        }
        return null;
    }



    // ========== MÉTHODE 2 : APPRENTISSAGE HISTORIQUE ==========
    private CategoryPrediction searchByHistoricalData(String label, Long userId) {
         LocalDateTime since = LocalDateTime.now().minusDays(settings.getHistoryLookbackDays());

         List<Transaction> pastTransactions = transactionRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId);

        for (Transaction tx : pastTransactions) {
            if (tx.getLabel() != null && tx.getCategory() != null) {
                double similarity = TextSimilarity.calculateSimilarity(
                        label,
                        tx.getLabel().toLowerCase()
                );

                // Seuil élevé pour l'apprentissage (80%)
                if (similarity > settings.getHistoryThreshold()) {
                    return new CategoryPrediction(
                            tx.getCategory(),
                            similarity * 0.9, // Score légèrement réduit
                            "Transaction similaire passée"
                    );
                }
            }
        }
        return null;
    }


    // ========== MÉTHODE 3 : SIMILARITÉ TEXTUELLE ==========
    private CategoryPrediction searchBySimilarity(String label) {
        List<Category> categories = categoryRepository.findAll();

        Category bestCategory = null;
        double bestScore = 0.0;

        for (Category category : categories) {
            double score = TextSimilarity.calculateSimilarity(
                    label,
                    category.getName().toLowerCase()
            );

            if (score > bestScore) {
                bestScore = score;
                bestCategory = category;
            }
        }

        // Seuil de confiance : 40%
        if (bestScore > settings.getHistoryThreshold()) {
            return new CategoryPrediction(
                    bestCategory,
                    bestScore * 0.7, // Score réduit car moins fiable
                    "Similarité avec le nom de catégorie"
            );
        }

        return null;
    }



    // ===== UTILITAIRES =====
    private Category getCategoryByName(String name) {
        return categoryRepository.findByNameIgnoreCase(name)
                .orElseThrow(() -> new IllegalStateException("Catégorie '" + name + "' introuvable"));
    }


    //Resultat
    public record CategoryPrediction(
            Category category,
            double confidenceScore,
            String method) { }
}
