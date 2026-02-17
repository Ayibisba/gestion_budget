package com.demo.BudgetApp.utils;

import org.apache.commons.text.similarity.LevenshteinDistance;

public class TextSimilarity {
    private  static final LevenshteinDistance distance = new LevenshteinDistance();

    /**
     * Calcule un score de ressemblance entre deux chaînes (0.0 à 1.0)
     *
     * @param s1 Première chaîne
     * @param s2 Deuxième chaîne
     * @return Score de similarité (1.0 = identique, 0.0 = totalement différent)
     */
    public static double calculateSimilarity(String s1, String s2) {
        if (s1 == null || s2 == null) return 0.0;
        // Normalisation : minuscules et suppression des espaces
        s1 = s1.toLowerCase().trim();
        s2 = s2.toLowerCase().trim();

        // Cas particulier : chaînes vides
        int maxLength = Math.max(s1.length(), s2.length());
        if (maxLength == 0) return 1.0;

        // Formule 1 - (distance / longueur_max)
        int editDistance = distance.apply(s1, s2);
        return 1.0 - ((double) editDistance / maxLength);
    }


    //Vérifie si deux chaînes sont similaires (seuil de 60%)
    public static boolean areSimilar(String s1, String s2) {
        return calculateSimilarity(s1, s2) >= 0.6;
    }
}
