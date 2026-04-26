// src/main.jsx
/**
 * 🚀 POINT D'ENTRÉE REACT
 * 
 * Ce fichier initialise l'application React
 * et monte le composant App dans le DOM
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './App.css'

// ============================================
// 1️⃣ MONTAGE DE L'APPLICATION
// ============================================

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// ============================================
// 2️⃣ LOGS DE DÉMARRAGE
// ============================================

console.log('%c🚀 Application BI - Churn Prediction', 'font-size: 16px; font-weight: bold; color: #667eea;')
console.log('%c📍 Backend API: http://localhost:8000', 'color: #27ae60;')
console.log('%c🌐 Frontend: http://localhost:5173', 'color: #3498db;')
console.log('%c💡 Tips:', 'font-weight: bold;')
console.log('   - Cliquez sur un client sur la carte pour voir les prédictions')
console.log('   - Posez des questions au chatbot IA pour obtenir des insights')
console.log('   - Les couleurs des marqueurs indiquent le niveau de risque')
