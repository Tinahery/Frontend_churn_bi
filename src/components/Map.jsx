// src/components/Map.jsx
/**
 * 🗺️ COMPOSANT CARTE - Map.jsx
 * 
 * Affiche une carte Leaflet avec:
 * - Marqueurs pour chaque client
 * - 2 Heatmaps (densité + churn)
 * - Contrôles de thermographie
 * 
 * IMPORTANT: Tous les styles sont dans App.css (section HEATMAP)
 */

import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fixes pour les icônes
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const MapComponent = ({ clients, onClientClick, selectedClient, prediction }) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markersRef = useRef({})
  const [mapInitialized, setMapInitialized] = useState(false)
  
  // États pour les heatmaps
  const [showDensityHeatmap, setShowDensityHeatmap] = useState(true)
  const [showChurnHeatmap, setShowChurnHeatmap] = useState(true)
  const heatmapDensityRef = useRef(null)
  const heatmapChurnRef = useRef(null)
  const [heatmapLibLoaded, setHeatmapLibLoaded] = useState(false)
  
  console.log("🗺️ Map.jsx RENDER - clients reçus:", clients.length)
  
  // ============================================
  // CHARGER LEAFLET-HEAT VIA CDN
  // ============================================
  useEffect(() => {
    console.log("📦 Chargement de leaflet-heat via CDN...")
    
    if (window.L && window.L.heatLayer) {
      console.log("✅ leaflet-heat déjà chargée")
      setHeatmapLibLoaded(true)
      return
    }
    
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet-heat/0.2.0/leaflet-heat.js'
    script.async = true
    
    script.onload = () => {
      console.log("✅ leaflet-heat chargée!")
      setHeatmapLibLoaded(true)
    }
    
    script.onerror = () => {
      console.error("❌ Erreur chargement leaflet-heat")
    }
    
    document.head.appendChild(script)
  }, [])
  
  // ============================================
  // INITIALISER LA CARTE
  // ============================================
  useEffect(() => {
    console.log("🗺️ Initialisation de la carte")
    
    if (!mapContainer.current) {
      console.error("❌ mapContainer NULL")
      return
    }
    
    try {
      map.current = L.map(mapContainer.current).setView([46.2276, 2.2137], 6)
      console.log("✅ Carte créée")
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current)
      
      L.control.scale().addTo(map.current)
      
      addHeatmapControls()
      
      setMapInitialized(true)
      console.log("✅ Carte initialisée")
    } catch (error) {
      console.error("❌ Erreur:", error)
    }
  }, [])
  
  // ============================================
  // AJOUTER MARQUEURS ET HEATMAPS
  // ============================================
  useEffect(() => {
    console.log("🗺️ Ajout marqueurs/heatmaps")
    
    if (!map.current || !mapInitialized || !clients.length) return
    
    // ============================================
    // 1️⃣ MARQUEURS
    // ============================================
    Object.values(markersRef.current).forEach(m => map.current.removeLayer(m))
    markersRef.current = {}
    
    let added = 0
    clients.forEach(client => {
      if (!client.latitude || !client.longitude) return
      
      try {
        const color = getRiskColor(client.churn_probability || 0)
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `<div class="marker-pin" style="background-color: ${color};"><i class="fas fa-map-pin"></i></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32]
        })
        
        const marker = L.marker([client.latitude, client.longitude], { icon })
          .addTo(map.current)
        
        marker.bindPopup(`
          <div class="marker-popup">
            <strong>${client.name}</strong><br/>
            Region: ${client.region}<br/>
            Risk: ${(client.churn_probability * 100).toFixed(1)}%
          </div>
        `)
        
        marker.on('click', () => onClientClick(client))
        markersRef.current[client.id] = marker
        added++
      } catch (e) {
        console.error("Erreur marqueur:", e)
      }
    })
    
    console.log(`✅ ${added} marqueurs`)
    
    // ============================================
    // 2️⃣ HEATMAPS
    // ============================================
    if (!window.L || !window.L.heatLayer) {
      console.warn("⚠️ leaflet-heat pas chargée")
      return
    }
    
    console.log("🔥 Création heatmaps...")
    
const validClients = clients.filter(
  c =>
    c.latitude !== null &&
    c.longitude !== null &&
    !isNaN(c.latitude) &&
    !isNaN(c.longitude)
)

const densityData = validClients.map(c =>
  [c.latitude, c.longitude, 0.5]
)

const churnData = validClients.map(c =>
  [c.latitude, c.longitude, c.churn_probability || 0]
)

    


    if (heatmapDensityRef.current) map.current.removeLayer(heatmapDensityRef.current)
    if (heatmapChurnRef.current) map.current.removeLayer(heatmapChurnRef.current)
    
    try {
      heatmapDensityRef.current = window.L.heatLayer(densityData, {
        radius: 35,
        blur: 25,
        maxZoom: 17,
        gradient: {
          0.0: '#0000ff',
          0.3: '#00ffff',
          0.5: '#00ff00',
          0.7: '#ffff00',
          1.0: '#ff0000'
        }
      })
      if (showDensityHeatmap) heatmapDensityRef.current.addTo(map.current)
      console.log("✅ Heatmap Densité")
    } catch (e) {
      console.error("Erreur heatmap densité:", e)
    }
    
    try {
      heatmapChurnRef.current = window.L.heatLayer(churnData, {
        radius: 40,
        blur: 30,
        maxZoom: 17,
        gradient: {
          0.0: '#00ff00',
          0.25: '#ffff00',
          0.5: '#ff8800',
          0.75: '#ff4400',
          1.0: '#ff0000'
        }
      })
      if (showChurnHeatmap) heatmapChurnRef.current.addTo(map.current)
      console.log("✅ Heatmap Churn")
    } catch (e) {
      console.error("Erreur heatmap churn:", e)
    }
    
  }, [clients, mapInitialized, showDensityHeatmap, showChurnHeatmap, heatmapLibLoaded])
  
  // ============================================
  // FONCTIONS
  // ============================================
  
  const getRiskColor = (prob) => {
    if (prob >= 0.8) return '#e74c3c'
    if (prob >= 0.6) return '#f39c12'
    if (prob >= 0.4) return '#f1c40f'
    return '#27ae60'
  }
  
  const toggleDensity = () => {
    const newState = !showDensityHeatmap
    setShowDensityHeatmap(newState)
    if (heatmapDensityRef.current && map.current) {
      if (newState) heatmapDensityRef.current.addTo(map.current)
      else map.current.removeLayer(heatmapDensityRef.current)
    }
  }
  
  const toggleChurn = () => {
    const newState = !showChurnHeatmap
    setShowChurnHeatmap(newState)
    if (heatmapChurnRef.current && map.current) {
      if (newState) heatmapChurnRef.current.addTo(map.current)
      else map.current.removeLayer(heatmapChurnRef.current)
    }
  }
  
  const addHeatmapControls = () => {
    console.log("🎛️ Ajout des contrôles de thermographie")
    
    const controlDiv = L.DomUtil.create('div', 'heatmap-controls')
    controlDiv.innerHTML = `
      <div class="heatmap-control-panel">
        <div class="control-title">🔥 Thermographie</div>
        
        <div class="control-item">
          <label>
            <input type="checkbox" id="toggle-density" ${showDensityHeatmap ? 'checked' : ''} />
            <span>🔵 Densité</span>
          </label>
        </div>
        
        <div class="control-item">
          <label>
            <input type="checkbox" id="toggle-churn" ${showChurnHeatmap ? 'checked' : ''} />
            <span>🔴 Risque Churn</span>
          </label>
        </div>
        
        <div class="control-legend">
          <div class="legend-group">
            <div class="legend-title">Densité</div>
            <div class="legend-gradient density-gradient"></div>
            <div class="legend-labels">
              <span>Faible</span>
              <span>Fort</span>
            </div>
          </div>
          
          <div class="legend-group">
            <div class="legend-title">Churn</div>
            <div class="legend-gradient churn-gradient"></div>
            <div class="legend-labels">
              <span>Faible</span>
              <span>Fort</span>
            </div>
          </div>
        </div>
      </div>
    `
    
    const control = L.Control.extend({
      options: { position: 'topright' },
      onAdd: () => controlDiv
    })
    
    new control().addTo(map.current)
    
    setTimeout(() => {
      const densityCheckbox = document.getElementById('toggle-density')
      const churnCheckbox = document.getElementById('toggle-churn')
      
      if (densityCheckbox) {
        densityCheckbox.addEventListener('change', toggleDensity)
        console.log("✅ Listener Densité ajouté")
      }
      
      if (churnCheckbox) {
        churnCheckbox.addEventListener('change', toggleChurn)
        console.log("✅ Listener Churn ajouté")
      }
    }, 500)
  }
  
  // ============================================
  // RENDU
  // ============================================
  
  return (
    <div className="map-wrapper">
      <div 
        ref={mapContainer} 
        id="map"
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '10px 0 0 0'
        }}
      />
      
      <div className="map-legend">
        <div className="legend-title">📊 Légende Risque Marqueurs</div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#27ae60' }}></span>
          <span>Faible (&lt;40%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#f1c40f' }}></span>
          <span>Moyen (40-60%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#f39c12' }}></span>
          <span>Élevé (60-80%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#e74c3c' }}></span>
          <span>Critique (&gt;80%)</span>
        </div>
      </div>
    </div>
  )
}

export default MapComponent
