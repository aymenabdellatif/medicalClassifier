# 🏥 MedVision AI — Classificateur d'Images Médicales
### Projet Honoris Hackathon

> Système de classification d'images médicales fictives (Normal / À vérifier)
> Stack : React 18 + Vite · Express/Node.js · MySQL

---

## 📁 Structure du projet

```
medical-classifier/
├── backend/
│   ├── middleware/
│   │   ├── classifier.js    ← Moteur IA (simulation CNN)
│   │   └── upload.js        ← Gestion upload Multer
│   ├── routes/
│   │   ├── classify.js      ← POST /api/classify (classification)
│   │   ├── images.js        ← GET /api/images (historique)
│   │   ├── stats.js         ← GET /api/stats (dashboard)
│   │   └── dataset.js       ← GET/POST /api/dataset
│   ├── uploads/             ← Images uploadées (créé automatiquement)
│   ├── db.js                ← Connexion MySQL (pool)
│   ├── server.js            ← Serveur Express principal
│   ├── database.sql         ← Schéma + données de démo
│   └── .env.example         ← Variables d'environnement
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx   ← Navigation sidebar
    │   │   └── Layout.css
    │   ├── pages/
    │   │   ├── Classifier.jsx  ← Page principale : upload + analyse
    │   │   ├── Dashboard.jsx   ← Statistiques globales
    │   │   ├── Historique.jsx  ← Toutes les images analysées
    │   │   └── Dataset.jsx     ← Dataset d'entraînement fictif
    │   ├── App.jsx          ← Router React
    │   ├── main.jsx
    │   └── index.css        ← Variables CSS globales
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Installation

### Prérequis
- Node.js ≥ 18
- MySQL ≥ 8.0 (XAMPP, WAMP, ou natif)
- npm

---

### 1. Base de données MySQL

1. Démarrer MySQL (XAMPP → Start MySQL, ou `mysql.server start`)
2. Ouvrir MySQL Workbench ou phpMyAdmin ou terminal :

```sql
mysql -u root -p < backend/database.sql
```

Ou copier-coller le contenu de `backend/database.sql` dans phpMyAdmin → onglet SQL.

---

### 2. Backend (Express/Node.js)

```bash
cd backend

# Copier et configurer les variables d'environnement
cp .env.example .env
# Ouvrir .env et ajuster si nécessaire (DB_USER, DB_PASSWORD...)

# Installer les dépendances
npm install

# Démarrer le serveur
npm start
# → http://localhost:5000
```

**Variables `.env` :**
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=          ← laisser vide si pas de mot de passe
DB_NAME=medical_classifier
PORT=5000
```

---

### 3. Frontend (React + Vite)

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
# → http://localhost:5173
```

---

### 4. Ouvrir l'application

→ **http://localhost:5173**

Les deux serveurs doivent être lancés simultanément.

---

## 🚀 Utilisation

### Page "Classifier"
1. Déposez une image (JPG/PNG/WebP) dans la zone de dépôt
2. Remplissez optionnellement les infos patient
3. Cliquez **"Lancer la classification"**
4. Le résultat apparaît avec :
   - Label : **Normal** ou **À vérifier**
   - Score de confiance
   - Features extraites (simulation CNN)
   - Temps de traitement

### Page "Dashboard"
- Statistiques globales (total, répartition, taux d'anomalie)
- Graphique donut de répartition
- Analyses récentes

### Page "Historique"
- Liste toutes les images analysées avec filtres
- Suppression possible

### Page "Dataset"
- Visualise les 15 exemples fictifs d'entraînement
- Partition Train / Validation / Test
- Possibilité d'ajouter des entrées

---

## 🧠 Architecture IA (Simulation CNN)

Le moteur IA (`backend/middleware/classifier.js`) simule un CNN en 3 étapes :

1. **Extraction de features** (luminosité, contraste, texture, bords, asymétrie)
2. **Calcul du score d'anomalie** (weighted sum simulant les poids du réseau)
3. **Classification par seuil** (threshold = 0.45)

Dans un projet réel, on utiliserait :
- TensorFlow.js (Node.js) avec un modèle `.h5` converti
- Ou un microservice Python (Flask/FastAPI) avec PyTorch/Keras

---

## 🗄️ Base de données (9 tables... 5 utilisées)

| Table | Rôle |
|-------|------|
| `utilisateurs` | Comptes (admin, médecin, technicien) |
| `images_medicales` | Métadonnées des images uploadées |
| `classifications` | Résultats IA + validation médicale |
| `dataset_entrainement` | Dataset fictif (15 exemples) |
| `statistiques` | Stats agrégées |

---

## 🛠️ API Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| `POST` | `/api/classify` | Upload + classification |
| `GET` | `/api/classify/:id` | Résultat par ID |
| `PATCH` | `/api/classify/:id/valider` | Validation médicale |
| `GET` | `/api/images` | Liste des images |
| `DELETE` | `/api/images/:id` | Supprimer image |
| `GET` | `/api/stats` | Statistiques dashboard |
| `GET` | `/api/dataset` | Dataset d'entraînement |
| `POST` | `/api/dataset` | Ajouter entrée dataset |
| `GET` | `/api/health` | Santé de l'API |

---

## ⚠️ Note importante

Ce projet est un **exercice pédagogique** pour le hackathon Honoris.  
Il ne s'agit pas d'un outil médical réel.  
Le modèle ne fait pas de diagnostic médical.

---

*Projet réalisé dans le cadre du Hackathon Honoris — BTS Informatique de Gestion*
