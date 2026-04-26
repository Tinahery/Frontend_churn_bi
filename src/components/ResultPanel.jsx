// src/components/ResultPanel.jsx
/**
 * 📊 COMPOSANT RÉSULTATS - ResultPanel.jsx (VERSION CORRIGÉE)
 * 
 * Affiche les résultats détaillés d'une prédiction:
 * - Informations du client
 * - Probabilité de churn
 * - Niveau de risque
 * - Visualisations
 * 
 * 🔧 CORRECTION APPORTÉE:
 * - Suppression des styles inutilisés
 * - Styles maintenant dans App.css
 * - Logique conditionnelle corrigée
 */

import React from 'react'

const ResultPanel = ({ prediction, client }) => {
  
  if (!prediction) {
    return (
      <div className="result-panel empty">
        <i className="fas fa-info-circle"></i>
        <p>Cliquez sur un client pour voir les détails</p>
      </div>
    )
  }
  
  // ============================================
  // 1️⃣ EXTRAIRE LES DONNÉES
  // ============================================
  
  const probability = prediction.churn_probability || 0
  const riskLevel = prediction.churn_risk || 'Inconnu'
  const clientInfo = prediction.client_info || {}
  const confidence = prediction.confidence || 0
  
  // ============================================
  // 2️⃣ FONCTIONS DE COULEUR
  // ============================================
  
  const getRiskColor = (prob) => {
    if (prob >= 0.8) return '#e74c3c' // Rouge
    if (prob >= 0.6) return '#f39c12' // Orange
    if (prob >= 0.4) return '#f1c40f' // Jaune
    return '#27ae60'                 // Vert
  }
  
  const getRiskBgColor = (prob) => {
    if (prob >= 0.8) return '#fadbd8' // Rouge clair
    if (prob >= 0.6) return '#fdebd0' // Orange clair
    if (prob >= 0.4) return '#fef9e7' // Jaune clair
    return '#d5f4e6'                 // Vert clair
  }
  
  // ============================================
  // 3️⃣ FONCTION HELPER POUR TENURE STATUS
  // ============================================
  
  const getTenureStatus = (months) => {
    if (!months) return '⚠️'
    if (months >= 24) return '✅ (Fidèle)'
    if (months >= 12) return '📊 (Modéré)'
    return '⚠️ (Nouveau)'
  }
  
  // ============================================
  // 4️⃣ RENDU
  // ============================================
  
  return (
    <div className="result-panel">
      {/* HEADER */}
      <div className="result-header">
        <div className="result-client-name">
          <i className="fas fa-user-tie"></i>
          {clientInfo.name || prediction.client_id}
        </div>
        <div className="result-region">
          📍 {clientInfo.region || 'N/A'}
        </div>
      </div>
      
      {/* RISQUE PRINCIPAL */}
      <div 
        className="risk-box"
        style={{ backgroundColor: getRiskBgColor(probability) }}
      >
        <div className="risk-title">Niveau de Risque</div>
        <div className="risk-badge" style={{ borderColor: getRiskColor(probability) }}>
          {riskLevel}
        </div>
      </div>
      
      {/* PROBABILITÉ VISUELLE */}
      <div className="prob-section">
        <div className="prob-label">
          Probabilité de Churn
          <span className="prob-percentage">{(probability * 100).toFixed(1)}%</span>
        </div>
        <div className="prob-bar">
          <div
            className="prob-fill"
            style={{
              width: `${probability * 100}%`,
              backgroundColor: getRiskColor(probability)
            }}
          >
            {probability > 0.3 && (
              <span className="prob-text">{(probability * 100).toFixed(0)}%</span>
            )}
          </div>
        </div>
      </div>
      
      {/* CONFIANCE */}
      <div className="confidence-section">
        <div className="confidence-label">
          Confiance du Modèle: {confidence.toFixed(1)}%
        </div>
        <div className="confidence-bar">
          <div
            className="confidence-fill"
            style={{ width: `${confidence}%` }}
          ></div>
        </div>
      </div>
      
      {/* DÉTAILS CLIENT */}
      <div className="details-section">
        <div className="details-title">📋 Détails Client</div>
        
        <div className="detail-row">
          <span className="detail-label">Ancienneté</span>
          <span className="detail-value">
            {clientInfo.tenure_months || 0} mois {getTenureStatus(clientInfo.tenure_months)}
          </span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Charges Mensuelles</span>
          <span className="detail-value">
            {(clientInfo.monthly_charges || 0).toFixed(2)}€
          </span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Contrat</span>
          <span className="detail-value">
            {clientInfo.contract_type || 'Inconnu'}
            {clientInfo.has_contract ? ' ✅' : ' ❌'}
          </span>
        </div>
      </div>
      
      {/* RECOMMANDATIONS */}
      <div className="recommendations-section">
        <div className="recommendations-title">💡 Recommandations</div>
        <div className="recommendations-list">
          {probability >= 0.8 && (
            <>
              <div className="recommendation critical">
                🚨 CONTACT IMMÉDIAT: Risque critique, appelez le client aujourd'hui
              </div>
              <div className="recommendation critical">
                💰 Offrir une remise ou upgrade de service
              </div>
              <div className="recommendation critical">
                📞 Assigner un account manager dédié
              </div>
            </>
          )}
          
          {probability >= 0.6 && probability < 0.8 && (
            <>
              <div className="recommendation high">
                ⚠️ À surveiller: Contact clients à prévoir
              </div>
              <div className="recommendation high">
                🎯 Proposer un programme de fidélité
              </div>
              <div className="recommendation high">
                📊 Analyser les raisons de mécontentement
              </div>
            </>
          )}
          
          {probability >= 0.4 && probability < 0.6 && (
            <>
              <div className="recommendation medium">
                📈 Augmenter l'engagement client
              </div>
              <div className="recommendation medium">
                🎁 Offrir des bonus ou avantages
              </div>
              <div className="recommendation medium">
                📧 Newsletter personnalisée
              </div>
            </>
          )}
          
          {probability < 0.4 && (
            <>
              <div className="recommendation low">
                ✅ Client loyal: Maintenir la relation
              </div>
              <div className="recommendation low">
                🎖️ Reconnaître la fidélité (rewards)
              </div>
              <div className="recommendation low">
                📣 Utiliser comme ambassadeur client
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* ACTIONS */}
      <div className="actions-section">
        <button className="action-btn primary">
          <i className="fas fa-phone"></i> Appeler
        </button>
        <button className="action-btn secondary">
          <i className="fas fa-envelope"></i> Email
        </button>
        <button className="action-btn secondary">
          <i className="fas fa-history"></i> Historique
        </button>
      </div>
    </div>
  )
}

export default ResultPanel
