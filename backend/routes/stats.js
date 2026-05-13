const express = require('express');
const router  = express.Router();
const db      = require('../db');

/**
 * GET /api/stats
 * Statistiques globales du système
 */
router.get('/', async (req, res) => {
  try {
    const [[counts]] = await db.execute(
      `SELECT
         COUNT(*)                                   AS total_images,
         SUM(c.resultat = 'normal')                 AS total_normales,
         SUM(c.resultat = 'a_verifier')             AS total_a_verifier,
         ROUND(AVG(c.confiance), 1)                 AS confiance_moyenne,
         ROUND(AVG(c.temps_traitement_ms), 0)       AS temps_moyen_ms,
         SUM(c.statut_validation = 'confirmee')     AS validations_confirmees,
         SUM(c.statut_validation = 'infirmee')      AS validations_infirmees,
         SUM(c.statut_validation = 'en_attente')    AS en_attente
       FROM images_medicales i
       LEFT JOIN classifications c ON c.image_id = i.id`
    );

    const [recents] = await db.execute(
      `SELECT i.nom_fichier, i.patient_ref, i.region_anatomique,
              c.resultat, c.confiance, i.created_at
       FROM images_medicales i
       LEFT JOIN classifications c ON c.image_id = i.id
       ORDER BY i.created_at DESC LIMIT 5`
    );

    const [parRegion] = await db.execute(
      `SELECT region_anatomique,
              COUNT(*) as total,
              SUM(c.resultat = 'a_verifier') as anomalies
       FROM images_medicales i
       LEFT JOIN classifications c ON c.image_id = i.id
       GROUP BY region_anatomique`
    );

    res.json({
      success: true,
      data: {
        ...counts,
        taux_anomalie: counts.total_images > 0
          ? Math.round((counts.total_a_verifier / counts.total_images) * 100)
          : 0,
        recents,
        par_region: parRegion
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
