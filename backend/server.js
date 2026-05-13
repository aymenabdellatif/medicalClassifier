const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les images uploadées statiquement
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ───────────────────────────────────────────────────
const classifyRoutes   = require('./routes/classify');
const imagesRoutes     = require('./routes/images');
const statsRoutes      = require('./routes/stats');
const datasetRoutes    = require('./routes/dataset');

app.use('/api/classify', classifyRoutes);
app.use('/api/images',   imagesRoutes);
app.use('/api/stats',    statsRoutes);
app.use('/api/dataset',  datasetRoutes);

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Medical Classifier API opérationnelle',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// ── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏥  Medical Classifier API démarrée`);
  console.log(`📡  http://localhost:${PORT}`);
  console.log(`🗄️   MySQL: ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME}\n`);
});
