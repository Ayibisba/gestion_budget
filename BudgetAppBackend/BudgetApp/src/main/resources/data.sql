-- ==========================================
-- CATÉGORIES SYSTÈME (PRÉ-DÉFINIES)
-- ==========================================
-- Insertion UNIQUEMENT si elles n'existent pas déjà

-- Alimentation
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Alimentation', 'Courses, restaurants, nourriture', '🍞', '#10B981', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Alimentation' AND type = 'SYSTEME'
);

-- Transport
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Transport', 'Taxi, bus, essence, transport', '🚗', '#3498DB', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Transport' AND type = 'SYSTEME'
);

-- Logement
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Logement', 'Loyer, eau, électricité', '🏠', '#2ECC71', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Logement' AND type = 'SYSTEME'
);

-- Santé
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Santé', 'Pharmacie, médecin, hôpital', '🏥', '#E74C3C', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Santé' AND type = 'SYSTEME'
);

-- Loisirs
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Loisirs', 'Sorties, sport, cinéma', '🎮', '#9B59B6', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Loisirs' AND type = 'SYSTEME'
);

-- Éducation
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Éducation', 'Livres, cours, formation', '📚', '#F39C12', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Éducation' AND type = 'SYSTEME'
);

-- Télécommunications
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Télécommunications', 'Crédit téléphonique, internet', '📱', '#1ABC9C', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Télécommunications' AND type = 'SYSTEME'
);

-- Vêtements
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Vêtements', 'Habits, chaussures, accessoires', '👕', '#E67E22', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Vêtements' AND type = 'SYSTEME'
);

-- Autre
INSERT INTO categories (name, description, icon, color, type, user_id, is_active_by_default)
SELECT 'Autre', 'Transactions diverses', '📦', '#95A5A6', 'SYSTEME', NULL, true
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Autre' AND type = 'SYSTEME'
);