const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'medical_classifier',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

// Test de connexion au démarrage
pool.getConnection()
  .then(conn => {
    console.log('✅  Connexion MySQL établie');
    conn.release();
  })
  .catch(err => {
    console.error('❌  Erreur MySQL:', err.message);
    console.error('    Vérifiez vos paramètres dans .env');
  });

module.exports = pool;
