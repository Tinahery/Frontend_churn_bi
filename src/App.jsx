// src/App.jsx
/**
 * 🎯 COMPOSANT PRINCIPAL - App.jsx
 * Orchestre la géométrie de l'application:
 * - Navbar en haut
 * - Deux colonnes: Sidebar (chat) + Map (Leaflet)
 */

import React, { useState, useEffect } from 'react'
import axios from 'axios'
import MapComponent from './components/Map'
import ResultPanel from './components/ResultPanel'
import ChatComponent from './components/Chat'

import './App.css'

const API_BASE_URL = 'http://localhost:8000'

function App() {
  // ============================================
  // 1️⃣ ÉTAT GLOBAL DE L'APPLICATION
  // ============================================
  const [selectedClient, setSelectedClient] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [clients, setClients] = useState([])
  const [chatHistory, setChatHistory] = useState([])
  const [apiStatus, setApiStatus] = useState('checking')
  
  // ============================================
  // 2️⃣ HOOKS : INITIALISATION
  // ============================================
  
  // Au montage : charger les clients et vérifier l'API
  useEffect(() => {
    checkApiHealth()
    fetchClients()
  }, [])
  
  // ============================================
  // 3️⃣ FONCTIONS API
  // ============================================
  
  /**
   * Vérifier que le backend est accessible
   */
  const checkApiHealth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`)
      if (response.data.status) {
        setApiStatus('connected')
        console.log('✅ API Backend connectée')
      }
    } catch (error) {
      setApiStatus('disconnected')
      setError('❌ Impossible de se connecter au backend. Assurez-vous que le serveur est lancé sur port 8000')
      console.error('API Error:', error)
    }
  }
  
  /**
   * Charger la liste de tous les clients
   */
  const fetchClients = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/clients`)
      setClients(response.data.clients)
      console.log(`✅ ${response.data.total} clients chargés`)
    } catch (error) {
      setError('Erreur lors du chargement des clients')
      console.error('Fetch clients error:', error)
    } finally {
      setLoading(false)
    }
  }
  
  /**
   * Prédire le churn pour un client sélectionné
   */
  const predictChurn = async (clientId) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await axios.post(`${API_BASE_URL}/predict`, {
        client_id: clientId,
        latitude: null,
        longitude: null
      })
      
      // Ajouter au chat
      setChatHistory([
        ...chatHistory,
        {
          type: 'user',
          text: `Prédire pour client ${clientId}`
        },
        {
          type: 'prediction',
          data: response.data
        }
      ])
      
      setPrediction(response.data)
      console.log('✅ Prédiction reçue:', response.data)
    } catch (error) {
      setError(`Erreur prédiction: ${error.response?.data?.detail || error.message}`)
      console.error('Predict error:', error)
    } finally {
      setLoading(false)
    }
  }
  
  /**
   * Envoyer une question au chatbot IA
   */
  const sendChatMessage = async (question) => {
    try {
      setLoading(true)
      setError(null)
      
      // Ajouter la question à l'historique
      const newHistory = [...chatHistory, { type: 'user', text: question }]
      setChatHistory(newHistory)
      
      // Envoyer au backend
      const response = await axios.post(`${API_BASE_URL}/chat/ask`, {
        question: question,
        conversation_history: newHistory
      })
      
      // Ajouter la réponse
      setChatHistory([
        ...newHistory,
        { type: 'ai', data: response.data }
      ])
      
      console.log('✅ Réponse IA reçue')
    } catch (error) {
      setError(`Erreur chat: ${error.response?.data?.detail || error.message}`)
      console.error('Chat error:', error)
      setChatHistory([...chatHistory, { 
        type: 'ai', 
        text: 'Erreur lors du traitement de votre question'
      }])
    } finally {
      setLoading(false)
    }
  }
  
  // ============================================
  // 4️⃣ GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================
  
  /**
   * Quand on clique sur un client sur la carte
   */
  const handleClientClick = (client) => {
    setSelectedClient(client)
    predictChurn(client.id)
  }
  
  /**
   * Effacer les erreurs
   */
  const clearError = () => {
    setError(null)
  }
  
  // ============================================
  // 5️⃣ RENDU
  // ============================================
  
  return (
    <div className="app-container">
      {/* NAVBAR */}
      <nav className="navbar-custom">
        <div className="navbar-content">
          <div className="navbar-brand">
            <i className="fas fa-chart-line"></i> BI Intelligente - Prédiction de Churn
          </div>
          <div className="navbar-status">
            {apiStatus === 'connected' ? (
              <span className="status-badge connected">
                <i className="fas fa-circle"></i> Connecté
              </span>
            ) : (
              <span className="status-badge disconnected">
                <i className="fas fa-circle"></i> Déconnecté
              </span>
            )}
          </div>
        </div>
      </nav>
      
      {/* ERREURS GLOBALES */}
      {error && (
        <div className="alert-error">
          <div className="alert-content">
            <i className="fas fa-exclamation-circle"></i>
            <span>{error}</span>
          </div>
          <button className="alert-close" onClick={clearError}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      {/* CONTENU PRINCIPAL */}
      <div className="container-main">
        {/* SIDEBAR GAUCHE : Chat et Résultats */}
        <div className="sidebar">
          {/* Section Chat */}
          <div className="section">
            <div className="section-title">
              <i className="fas fa-comments"></i>
              Chat IA
            </div>
            <ChatComponent 
              onSendMessage={sendChatMessage}
              history={chatHistory}
              loading={loading}
            />
          </div>
          
          {/* Section Résultats */}
          {prediction && (
            <div className="section">
              <div className="section-title">
                <i className="fas fa-chart-bar"></i>
                Résultat Prédiction
              </div>
              <ResultPanel 
                prediction={prediction}
                client={selectedClient}
              />
            </div>
          )}
          
          {/* Section Statistiques Rapides */}
          <div className="section">
            <div className="section-title">
              <i className="fas fa-info-circle"></i>
              Infos Rapides
            </div>
            <div className="quick-stats">
              <div className="stat-box">
                <div className="stat-label">Clients Total</div>
                <div className="stat-value">{clients.length}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Chats</div>
                <div className="stat-value">{chatHistory.length}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">API Status</div>
                <div className="stat-value">
                  {apiStatus === 'connected' ? '✅' : '❌'}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* DROITE : Carte Leaflet */}
        <div className="map-container">
          {loading && <div className="loading-overlay">⏳ Chargement...</div>}
          
          <MapComponent 
            clients={clients}
            onClientClick={handleClientClick}
            selectedClient={selectedClient}
            prediction={prediction}
          />
        </div>
      </div>
    </div>
  )
}

export default App
