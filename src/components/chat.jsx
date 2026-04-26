// src/components/Chat.jsx
/**
 * 💬 COMPOSANT CHAT - Chat.jsx
 * 
 * Interface de chat pour poser des questions IA
 * - Historique des messages
 * - Suggestions de questions
 * - Réponses en temps réel
 */

import React, { useState, useRef, useEffect } from 'react'

const ChatComponent = ({ onSendMessage, history, loading }) => {
  // ============================================
  // 1️⃣ ÉTAT LOCAL
  // ============================================
  
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef(null)
  const suggestedQuestions = [
    "Quels clients risquent de partir?",
    "Parlez-moi de la région Nord",
    "Clients les plus loyaux?",
    "Combien à risque critique?",
    "Revenu par région?"
  ]
  
  // ============================================
  // 2️⃣ AUTO-SCROLL VERS LE BAS
  // ============================================
  
  useEffect(() => {
    // Scroll vers le dernier message
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])
  
  // ============================================
  // 3️⃣ GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================
  
  /**
   * Envoyer un message
   */
  const handleSendMessage = () => {
    if (!inputValue.trim()) return
    
    // Appeler le callback parent
    onSendMessage(inputValue.trim())
    
    // Vider l'input
    setInputValue('')
  }
  
  /**
   * Envoyer une question suggérée
   */
  const handleSuggestedQuestion = (question) => {
    onSendMessage(question)
  }
  
  /**
   * Envoyer au clavier Enter
   */
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }
  
  // ============================================
  // 4️⃣ RENDU DES MESSAGES
  // ============================================
  
  /**
   * Render un message utilisateur
   */
  const renderUserMessage = (message, index) => (
    <div key={index} className="message-wrapper user">
      <div className="message-content user-message">
        <i className="fas fa-user-circle"></i>
        <p>{message.text}</p>
      </div>
    </div>
  )
  
  /**
   * Render une réponse IA
   */
  const renderAiMessage = (message, index) => (
    <div key={index} className="message-wrapper ai">
      <div className="message-content ai-message">
        <i className="fas fa-robot"></i>
        <div className="ai-response">
          {message.data && (
            <>
              <div className="ai-text">{message.data.answer}</div>
              
              {/* Afficher clients relatifs si présents */}
              {message.data.related_clients && message.data.related_clients.length > 0 && (
                <div className="ai-clients">
                  <strong>Clients concernés:</strong>
                  <ul>
                    {message.data.related_clients.slice(0, 3).map((client, i) => (
                      <li key={i}>
                        {client.name} - {client.region}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Afficher suggestions de suivi */}
              {message.data.followup_suggestions && (
                <div className="ai-suggestions">
                  <strong>Questions suivantes:</strong>
                  <div className="suggestions-grid">
                    {message.data.followup_suggestions.map((suggestion, i) => (
                      <button
                        key={i}
                        className="suggestion-btn"
                        onClick={() => handleSuggestedQuestion(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="ai-confidence">
                Confiance: {(message.data.confidence * 100).toFixed(0)}%
              </div>
            </>
          )}
          
          {message.text && (
            <p>{message.text}</p>
          )}
        </div>
      </div>
    </div>
  )
  
  /**
   * Render un résultat de prédiction
   */
  const renderPredictionMessage = (message, index) => {
    const pred = message.data
    return (
      <div key={index} className="message-wrapper prediction">
        <div className="message-content prediction-message">
          <i className="fas fa-chart-bar"></i>
          <div className="prediction-result">
            <div className="pred-header">
              📊 Prédiction: {pred.client_info?.name || pred.client_id}
            </div>
            
            <div className="pred-grid">
              <div className="pred-item">
                <label>Probabilité Churn</label>
                <div className="pred-value">{(pred.churn_probability * 100).toFixed(1)}%</div>
              </div>
              
              <div className="pred-item">
                <label>Niveau Risque</label>
                <div className="pred-value pred-risk">{pred.churn_risk}</div>
              </div>
              
              <div className="pred-item">
                <label>Région</label>
                <div className="pred-value">{pred.client_info?.region || 'N/A'}</div>
              </div>
              
              <div className="pred-item">
                <label>Tenure</label>
                <div className="pred-value">{pred.client_info?.tenure_months || 0} mois</div>
              </div>
            </div>
            
            {/* Barre de progression visuelle */}
            <div className="pred-progressbar">
              <div 
                className="pred-progress-fill"
                style={{
                  width: `${pred.churn_probability * 100}%`,
                  backgroundColor: getProbabilityColor(pred.churn_probability)
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /**
   * Déterminer la couleur selon la probabilité
   */
  const getProbabilityColor = (prob) => {
    if (prob >= 0.8) return '#e74c3c' // Rouge
    if (prob >= 0.6) return '#f39c12' // Orange
    if (prob >= 0.4) return '#f1c40f' // Jaune
    return '#27ae60'                 // Vert
  }
  
  // ============================================
  // 5️⃣ RENDU PRINCIPAL
  // ============================================
  
  return (
    <div className="chat-container">
      {/* MESSAGES */}
      <div className="chat-messages">
        {history.length === 0 ? (
          <div className="chat-empty">
            <i className="fas fa-comments"></i>
            <p>Posez une question pour commencer</p>
            <p className="chat-empty-hint">
              Exemples: "Clients à risque?", "Région Nord?"
            </p>
          </div>
        ) : (
          history.map((message, index) => {
            if (message.type === 'user') {
              return renderUserMessage(message, index)
            } else if (message.type === 'ai') {
              return renderAiMessage(message, index)
            } else if (message.type === 'prediction') {
              return renderPredictionMessage(message, index)
            }
            return null
          })
        )}
        
        {/* Loader pendant le chargement */}
        {loading && (
          <div className="message-wrapper ai">
            <div className="message-content ai-message">
              <div className="loading-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        {/* Scroll vers le bas */}
        <div ref={messagesEndRef} />
      </div>
      
      {/* SUGGESTIONS RAPIDES */}
      {history.length < 3 && (
        <div className="chat-suggestions">
          <div className="suggestions-label">💡 Questions suggérées:</div>
          <div className="suggestions-list">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                className="suggestion-quick-btn"
                onClick={() => handleSuggestedQuestion(question)}
              >
                <i className="fas fa-arrow-right"></i> {question}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* INPUT */}
      <div className="chat-input-area">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Posez votre question... (Appuyez sur Entrée pour envoyer)"
          disabled={loading}
          rows="3"
        />
        
        <button
          onClick={handleSendMessage}
          disabled={loading || !inputValue.trim()}
          className="chat-send-btn"
        >
          {loading ? (
            <>
              <i className="fas fa-spinner fa-spin"></i> Chargement...
            </>
          ) : (
            <>
              <i className="fas fa-paper-plane"></i> Envoyer
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default ChatComponent

// ============================================
// STYLES INTÉGRÉS
// ============================================

const styles = `
<style>
  .chat-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: white;
    border-radius: 8px;
    overflow: hidden;
  }
  
  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 15px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    background: #f9f9f9;
  }
  
  .chat-empty {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 200px;
    color: #999;
    text-align: center;
  }
  
  .chat-empty i {
    font-size: 48px;
    margin-bottom: 10px;
    opacity: 0.5;
  }
  
  .chat-empty-hint {
    font-size: 0.85rem;
    margin-top: 8px;
    color: #bbb;
  }
  
  .message-wrapper {
    display: flex;
    margin-bottom: 8px;
  }
  
  .message-wrapper.user {
    justify-content: flex-end;
  }
  
  .message-wrapper.ai,
  .message-wrapper.prediction {
    justify-content: flex-start;
  }
  
  .message-content {
    display: flex;
    gap: 8px;
    max-width: 90%;
    padding: 10px 12px;
    border-radius: 8px;
    font-size: 0.95rem;
    line-height: 1.4;
  }
  
  .user-message {
    background: #667eea;
    color: white;
  }
  
  .ai-message,
  .prediction-message {
    background: white;
    border: 1px solid #ddd;
    border-left: 3px solid #667eea;
  }
  
  .message-content i {
    font-size: 1.2rem;
    min-width: 20px;
  }
  
  .ai-response {
    flex: 1;
  }
  
  .ai-text {
    margin-bottom: 10px;
    color: #333;
    white-space: pre-wrap;
  }
  
  .ai-clients {
    background: #f0f0f0;
    padding: 8px;
    border-radius: 4px;
    margin-bottom: 8px;
    font-size: 0.85rem;
  }
  
  .ai-clients ul {
    list-style: none;
    padding: 0;
    margin-top: 5px;
  }
  
  .ai-clients li {
    padding: 3px 0;
    color: #667eea;
    font-weight: 500;
  }
  
  .ai-suggestions {
    background: #fffacd;
    padding: 8px;
    border-radius: 4px;
    font-size: 0.85rem;
  }
  
  .suggestions-grid {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 5px;
  }
  
  .suggestion-btn {
    background: white;
    border: 1px solid #667eea;
    color: #667eea;
    padding: 5px 8px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.8rem;
    text-align: left;
    transition: all 0.2s;
  }
  
  .suggestion-btn:hover {
    background: #667eea;
    color: white;
  }
  
  .ai-confidence {
    font-size: 0.75rem;
    color: #999;
    margin-top: 8px;
  }
  
  .prediction-result {
    width: 100%;
  }
  
  .pred-header {
    font-weight: bold;
    color: #667eea;
    margin-bottom: 8px;
    padding-bottom: 5px;
    border-bottom: 2px solid #667eea;
  }
  
  .pred-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 8px;
  }
  
  .pred-item {
    background: #f0f0f0;
    padding: 6px;
    border-radius: 4px;
  }
  
  .pred-item label {
    font-size: 0.75rem;
    color: #666;
    display: block;
  }
  
  .pred-value {
    font-weight: bold;
    color: #667eea;
    margin-top: 3px;
  }
  
  .pred-risk {
    animation: pulse 1.5s infinite;
  }
  
  .pred-progressbar {
    height: 20px;
    background: #e0e0e0;
    border-radius: 10px;
    overflow: hidden;
    margin-top: 8px;
  }
  
  .pred-progress-fill {
    height: 100%;
    border-radius: 10px;
    transition: width 0.3s;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 0.7rem;
    font-weight: bold;
  }
  
  .loading-dots {
    display: flex;
    gap: 4px;
  }
  
  .loading-dots span {
    width: 8px;
    height: 8px;
    background: #667eea;
    border-radius: 50%;
    animation: bounce 1.4s infinite;
  }
  
  .loading-dots span:nth-child(2) {
    animation-delay: 0.2s;
  }
  
  .loading-dots span:nth-child(3) {
    animation-delay: 0.4s;
  }
  
  @keyframes bounce {
    0%, 100% { transform: translateY(0); opacity: 0.7; }
    50% { transform: translateY(-10px); opacity: 1; }
  }
  
  .chat-suggestions {
    padding: 12px;
    background: #f0f7ff;
    border-top: 1px solid #ddd;
  }
  
  .suggestions-label {
    font-size: 0.85rem;
    font-weight: bold;
    color: #667eea;
    margin-bottom: 8px;
  }
  
  .suggestions-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  
  .suggestion-quick-btn {
    background: white;
    border: 1px solid #667eea;
    color: #667eea;
    padding: 8px 10px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.85rem;
    text-align: left;
    transition: all 0.2s;
  }
  
  .suggestion-quick-btn:hover {
    background: #667eea;
    color: white;
  }
  
  .chat-input-area {
    padding: 12px;
    background: white;
    border-top: 1px solid #ddd;
    display: flex;
    gap: 8px;
  }
  
  .chat-input-area textarea {
    flex: 1;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-family: inherit;
    font-size: 0.95rem;
    resize: none;
  }
  
  .chat-input-area textarea:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  .chat-input-area textarea:disabled {
    background: #f5f5f5;
  }
  
  .chat-send-btn {
    padding: 10px 15px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.2s;
    white-space: nowrap;
  }
  
  .chat-send-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
  
  .chat-send-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
</style>
`
