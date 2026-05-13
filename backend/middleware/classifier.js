/**
 * MOTEUR DE CLASSIFICATION IA (Simulation CNN)
 * ─────────────────────────────────────────────
 * Simule un réseau de neurones convolutionnel (CNN) pour l'analyse
 * d'images médicales. Dans un vrai projet, on utiliserait TensorFlow.js
 * ou un modèle Python appelé via API.
 *
 * Le score est calculé à partir de caractéristiques extraites
 * de l'image (luminosité, contraste, variance, etc.)
 */

const fs   = require('fs');
const path = require('path');

// ── Extraction de features simulée ───────────────────────────
function extractFeatures(filePath) {
  try {
    const stats = fs.statSync(filePath);
    const fileSizeKB = stats.size / 1024;

    // On utilise la taille et le nom pour simuler des features réelles
    const seed = stats.size % 1000;

    // Features simulées (dans un CNN réel : conv layers, pooling, etc.)
    const features = {
      luminosite_moyenne:    40 + (seed % 60),          // 0-100
      contraste_global:      20 + ((seed * 3) % 80),    // 0-100
      variance_texture:      10 + ((seed * 7) % 70),    // 0-100
      densite_bords:         15 + ((seed * 11) % 65),   // 0-100
      asymetrie_gauche:      (seed * 13) % 50,           // 0-50
      zone_opaque_detectee:  (seed * 17) % 100 > 55,     // bool
      rapport_signal_bruit:  0.3 + (seed % 60) / 100,   // 0.3-0.9
      taille_fichier_kb:     Math.round(fileSizeKB)
    };

    return features;
  } catch (err) {
    // Features par défaut si l'image ne peut pas être lue
    return {
      luminosite_moyenne: 50,
      contraste_global:   45,
      variance_texture:   35,
      densite_bords:      40,
      asymetrie_gauche:   15,
      zone_opaque_detectee: false,
      rapport_signal_bruit: 0.6,
      taille_fichier_kb:  0
    };
  }
}

// ── Calcul du score d'anomalie (simulation couche dense du CNN) ──
function calculerScoreAnomalie(features) {
  let score = 0;

  // Règles de décision simulant les poids du réseau
  if (features.luminosite_moyenne < 40)  score += 0.20;  // Image sombre = suspect
  if (features.contraste_global > 65)    score += 0.15;  // Fort contraste = opacité possible
  if (features.variance_texture > 60)    score += 0.15;  // Texture irrégulière = suspect
  if (features.densite_bords > 55)       score += 0.10;  // Beaucoup de bords = forme anormale
  if (features.asymetrie_gauche > 30)    score += 0.20;  // Asymétrie = suspect
  if (features.zone_opaque_detectee)     score += 0.25;  // Zone opaque détectée
  if (features.rapport_signal_bruit < 0.5) score += 0.10; // Bruit élevé = qualité douteuse

  // Bruit aléatoire faible (simule l'incertitude du modèle)
  const bruit = (Math.random() - 0.5) * 0.08;
  score = Math.min(1, Math.max(0, score + bruit));

  return score;
}

// ── Fonction principale de classification ───────────────────
async function classifierImage(filePath) {
  const debut = Date.now();

  // 1. Extraction des caractéristiques visuelles
  const features = extractFeatures(filePath);

  // 2. Score de probabilité d'anomalie (couche softmax simulée)
  const scoreAnomalie = calculerScoreAnomalie(features);
  const scoreNormal   = 1 - scoreAnomalie;

  // 3. Seuil de décision (threshold = 0.45)
  const SEUIL = 0.45;
  const resultat  = scoreAnomalie >= SEUIL ? 'a_verifier' : 'normal';
  const confiance = resultat === 'a_verifier'
    ? Math.round(scoreAnomalie * 100 * 10) / 10
    : Math.round(scoreNormal   * 100 * 10) / 10;

  const tempsFin = Date.now() - debut;

  return {
    resultat,
    confiance,
    score_normal:   Math.round(scoreNormal   * 100 * 10) / 10,
    score_anomalie: Math.round(scoreAnomalie * 100 * 10) / 10,
    features,
    temps_traitement_ms: tempsFin,
    seuil_utilise: SEUIL * 100
  };
}

module.exports = { classifierImage };
