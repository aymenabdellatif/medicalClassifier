const express  = require('express');
const router   = express.Router();
const path     = require('path');
const { v4: uuidv4 } = require('uuid');

const db               = require('../db');
const upload           = require('../middleware/upload');
const { classifierImage } = require('../middleware/classifier');

/**
 * POST /api/classify
 * Upload + classification d'une image médicale
 */
router.post('/', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Aucune image fournie.' });
  }

  const { patient_ref, region_anatomique, notes_cliniques } = req.body;
  const imageUuid = uuidv4();

  try {
    // 1. Enregistrer l'image en base
    const [imgResult] = await db.execute(
      `INSERT INTO images_medicales
         (uuid, nom_fichier, chemin_fichier, taille_fichier, type_mime,
          patient_ref, region_anatomique, notes_cliniques)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        imageUuid,
        req.file.filename,
        req.file.path,
        req.file.size,
        req.file.mimetype,
        patient_ref   || null,
        region_anatomique || 'thorax',
        notes_cliniques || null
      ]
    );
    const imageId = imgResult.insertId;

    // 2. Lancer la classification IA
    const classification = await classifierImage(req.file.path);

    // 3. Enregistrer le résultat en base
    await db.execute(
      `INSERT INTO classifications
         (image_id, resultat, confiance, score_normal, score_anomalie,
          features, temps_traitement_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        imageId,
        classification.resultat,
        classification.confiance,
        classification.score_normal,
        classification.score_anomalie,
        JSON.stringify(classification.features),
        classification.temps_traitement_ms
      ]
    );

    // 4. Mettre à jour les statistiques
    await db.execute(
      `UPDATE statistiques
       SET total_images = total_images + 1,
           total_normales   = total_normales   + ?,
           total_a_verifier = total_a_verifier + ?
       ORDER BY id DESC LIMIT 1`,
      [
        classification.resultat === 'normal'     ? 1 : 0,
        classification.resultat === 'a_verifier' ? 1 : 0
      ]
    );

    // 5. Répondre au frontend
    return res.json({
      success: true,
      image: {
        id:       imageId,
        uuid:     imageUuid,
        filename: req.file.filename,
        url:      `/uploads/${req.file.filename}`,
        size_kb:  Math.round(req.file.size / 1024)
      },
      classification: {
        resultat:           classification.resultat,
        label:              classification.resultat === 'normal' ? 'Normal' : 'À vérifier',
        confiance:          classification.confiance,
        score_normal:       classification.score_normal,
        score_anomalie:     classification.score_anomalie,
        temps_ms:           classification.temps_traitement_ms,
        features:           classification.features
      }
    });

  } catch (err) {
    console.error('Erreur classification:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/classify/:id
 * Récupérer le résultat d'une classification par ID image
 */
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT c.*, i.nom_fichier, i.patient_ref, i.region_anatomique, i.uuid
       FROM classifications c
       JOIN images_medicales i ON c.image_id = i.id
       WHERE c.image_id = ?
       ORDER BY c.id DESC LIMIT 1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Non trouvé' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * PATCH /api/classify/:id/valider
 * Validation médicale du résultat
 */
router.patch('/:id/valider', async (req, res) => {
  const { statut_validation, validee_par } = req.body;
  const validStatuts = ['confirmee', 'infirmee'];
  if (!validStatuts.includes(statut_validation)) {
    return res.status(400).json({ success: false, message: 'Statut invalide' });
  }
  try {
    await db.execute(
      `UPDATE classifications SET statut_validation = ?, validee_par = ? WHERE id = ?`,
      [statut_validation, validee_par || null, req.params.id]
    );
    res.json({ success: true, message: 'Validation enregistrée' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
