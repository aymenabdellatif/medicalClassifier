const express = require('express');
const router  = express.Router();
const db      = require('../db');

/**
 * GET /api/dataset
 * Récupérer le dataset d'entraînement fictif
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM dataset_entrainement ORDER BY utilise_pour, label, id`
    );

    const [stats] = await db.execute(
      `SELECT
         utilise_pour,
         COUNT(*) as total,
         SUM(label='normal') as normales,
         SUM(label='a_verifier') as anomalies
       FROM dataset_entrainement
       GROUP BY utilise_pour`
    );

    res.json({ success: true, data: rows, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/dataset
 * Ajouter une entrée au dataset
 */
router.post('/', async (req, res) => {
  const { nom_image, label, description, utilise_pour } = req.body;
  if (!nom_image || !label) {
    return res.status(400).json({ success: false, message: 'nom_image et label requis' });
  }
  try {
    await db.execute(
      `INSERT INTO dataset_entrainement (nom_image, label, description, utilise_pour)
       VALUES (?, ?, ?, ?)`,
      [nom_image, label, description || null, utilise_pour || 'train']
    );
    res.json({ success: true, message: 'Entrée dataset ajoutée' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
