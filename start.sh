#!/bin/bash
echo "============================================"
echo "   MedVision AI - Démarrage"
echo "   Hackathon Honoris"
echo "============================================"
echo ""

echo "[1/2] Démarrage du Backend (port 5000)..."
cd backend
npm install
npm start &
BACKEND_PID=$!

sleep 2

echo ""
echo "[2/2] Démarrage du Frontend (port 5173)..."
cd ../frontend
npm install
npm run dev &
FRONTEND_PID=$!

echo ""
echo "============================================"
echo " Application disponible sur :"
echo " http://localhost:5173"
echo "============================================"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter les serveurs."

wait $BACKEND_PID $FRONTEND_PID
