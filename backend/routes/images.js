const express = require('express');
const router  = express.Router();
const db      = require('../db');
const fs      = require('fs');

/**
 * GET /api/images
 * Liste toutes les images avec leurs classifications
 */
router.get('/', async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const filtre = req.query.resultat; // 'normal' | 'a_verifier' | undefined

    let where = '';
    let params = [];
    if (filtre && ['normal', 'a_verifier'].includes(filtre)) {
      where = 'WHERE c.resultat = ?';
      params.push(filtre);
    }

    const [rows] = await db.execute(
      `SELECT
         i.id, i.uuid, i.nom_fichier, i.patient_ref, i.region_anatomique,
         i.taille_fichier, i.created_at,
         c.resultat, c.confiance, c.statut_validation, c.temps_traitement_ms
       FROM images_medicales i
       LEFT JOIN classifications c ON c.image_id = i.id
       ${where}
       ORDER BY i.created_at DESC
       LIMIT ${limit} OFFSET ${offset}`,
      params
    );

    const [[{ total }]] = await db.execute(
      `SELECT COUNT(*) as total
       FROM images_medicales i
       LEFT JOIN classifications c ON c.image_id = i.id
       ${where}`,
      params
    );

    const images = rows.map(r => ({
      ...r,
      url: `/uploads/${r.nom_fichier}`,
      taille_kb: Math.round(r.taille_fichier / 1024)
    }));

    res.json({ success: true, data: images, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/images/:uuid
 * DÃ©tail d'une image + classification complÃ¨te
 */
router.get('/:uuid', async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT i.*, c.resultat, c.confiance, c.score_normal, c.score_anomalie,
              c.features, c.statut_validation, c.temps_traitement_ms
       FROM images_medicales i
       LEFT JOIN classifications c ON c.image_id = i.id
       WHERE i.uuid = ?`,
      [req.params.uuid]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Image non trouvÃ©e' });
    const img = rows[0];
    img.url = `/uploads/${img.nom_fichier}`;
    if (img.features && typeof img.features === 'string') {
      img.features = JSON.parse(img.features);
    }
    res.json({ success: true, data: img });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * DELETE /api/images/:id
 * Supprimer une image et son fichier
 */
router.delete('/:id', async (req, res) => {
  try {
    const [[img]] = await db.execute(
      'SELECT chemin_fichier FROM images_medicales WHERE id = ?', [req.params.id]
    );
    if (!img) return res.status(404).json({ success: false, message: 'Non trouvÃ©e' });

    // Supprimer le fichier physique
    if (fs.existsSync(img.chemin_fichier)) {
      fs.unlinkSync(img.chemin_fichier);
    }

    await db.execute('DELETE FROM images_medicales WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Image supprimÃ©e' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;