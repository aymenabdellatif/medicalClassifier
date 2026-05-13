-- ============================================================
-- MEDICAL CLASSIFIER - Base de données
-- Projet Honoris Hackathon
-- ============================================================

CREATE DATABASE IF NOT EXISTS medical_classifier
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE medical_classifier;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS utilisateurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  role ENUM('admin', 'medecin', 'technicien') DEFAULT 'technicien',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des images médicales
CREATE TABLE IF NOT EXISTS images_medicales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) NOT NULL UNIQUE,
  nom_fichier VARCHAR(255) NOT NULL,
  chemin_fichier VARCHAR(500) NOT NULL,
  taille_fichier INT,
  type_mime VARCHAR(100),
  patient_ref VARCHAR(50),
  region_anatomique ENUM('thorax', 'abdomen', 'crane', 'colonne', 'membre', 'autre') DEFAULT 'thorax',
  notes_cliniques TEXT,
  uploaded_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES utilisateurs(id) ON DELETE SET NULL
);

-- Table des classifications (résultats IA)
CREATE TABLE IF NOT EXISTS classifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  image_id INT NOT NULL,
  resultat ENUM('normal', 'a_verifier') NOT NULL,
  confiance DECIMAL(5,2) NOT NULL COMMENT 'Score de confiance en %',
  score_normal DECIMAL(5,2),
  score_anomalie DECIMAL(5,2),
  features JSON COMMENT 'Caractéristiques extraites (simulation)',
  temps_traitement_ms INT,
  validee_par INT NULL COMMENT 'Médecin qui a validé',
  statut_validation ENUM('en_attente', 'confirmee', 'infirmee') DEFAULT 'en_attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (image_id) REFERENCES images_medicales(id) ON DELETE CASCADE,
  FOREIGN KEY (validee_par) REFERENCES utilisateurs(id) ON DELETE SET NULL
);

-- Table des statistiques globales (mise à jour périodique)
CREATE TABLE IF NOT EXISTS statistiques (
  id INT AUTO_INCREMENT PRIMARY KEY,
  date_calcul DATE NOT NULL,
  total_images INT DEFAULT 0,
  total_normales INT DEFAULT 0,
  total_a_verifier INT DEFAULT 0,
  precision_modele DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table du dataset d'entraînement (fictif)
CREATE TABLE IF NOT EXISTS dataset_entrainement (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom_image VARCHAR(255) NOT NULL,
  label ENUM('normal', 'a_verifier') NOT NULL,
  source VARCHAR(100) DEFAULT 'fictif',
  description TEXT,
  utilise_pour ENUM('train', 'validation', 'test') DEFAULT 'train',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- DONNÉES DE DÉMO
-- ============================================================

-- Utilisateur admin par défaut (mot de passe: admin123)
INSERT INTO utilisateurs (nom, email, mot_de_passe, role) VALUES
('Administrateur', 'admin@medical-ai.tn', '$2b$10$rQnlMzfN8pVvRwqVz1mKAO', 'admin'),
('Dr. Ben Ali', 'benali@medical-ai.tn', '$2b$10$rQnlMzfN8pVvRwqVz1mKAO', 'medecin'),
('Technicien Sami', 'sami@medical-ai.tn', '$2b$10$rQnlMzfN8pVvRwqVz1mKAO', 'technicien');

-- Dataset fictif d'entraînement
INSERT INTO dataset_entrainement (nom_image, label, description, utilise_pour) VALUES
('radio_thorax_001.png', 'normal', 'Radiographie thoracique sans anomalie visible', 'train'),
('radio_thorax_002.png', 'normal', 'Champs pulmonaires clairs, cœur de taille normale', 'train'),
('radio_thorax_003.png', 'a_verifier', 'Zone d opacité suspecte lobe inférieur droit', 'train'),
('radio_thorax_004.png', 'a_verifier', 'Élargissement médiastinal suspect', 'train'),
('radio_thorax_005.png', 'normal', 'Structures osseuses normales, pas d infiltrat', 'train'),
('radio_thorax_006.png', 'a_verifier', 'Opacité nodulaire 2cm environ', 'validation'),
('radio_thorax_007.png', 'normal', 'Radiographie de contrôle, RAS', 'validation'),
('radio_thorax_008.png', 'a_verifier', 'Épanchement pleural possible côté gauche', 'test'),
('radio_thorax_009.png', 'normal', 'Suivi post-opératoire normal', 'test'),
('radio_thorax_010.png', 'a_verifier', 'Infiltrat diffus zones basales', 'train'),
('radio_thorax_011.png', 'normal', 'Radiographie adulte sain, 35 ans', 'train'),
('radio_thorax_012.png', 'a_verifier', 'Asymétrie pulmonaire légère', 'train'),
('radio_thorax_013.png', 'normal', 'Pas de lésion détectable', 'train'),
('radio_thorax_014.png', 'normal', 'Contrôle annuel normal', 'validation'),
('radio_thorax_015.png', 'a_verifier', 'Zone de condensation apex droit', 'test');

-- Statistiques initiales
INSERT INTO statistiques (date_calcul, total_images, total_normales, total_a_verifier, precision_modele)
VALUES (CURDATE(), 15, 8, 7, 87.50);
