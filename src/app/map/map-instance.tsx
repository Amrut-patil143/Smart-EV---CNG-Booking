
"use client"

import { useEffect, useState, memo } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

/**
 * Global Leaflet configuration.
 * Executed only on the client once to fix marker icon paths.
 */
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  })
}

interface MapInstanceProps {
  stations: any[]
  onSelectStation: (station: any) => void
}

/**
 * MapInstance handles the Leaflet map lifecycle.
 * It is wrapped in memo to prevent unnecessary re-renders from the parent,
 * which is critical for avoiding "Map container is already initialized" errors.
 */
function MapInstance({ stations, onSelectStation }: MapInstanceProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // No explicit cleanup needed for react-leaflet if component stays mounted.
    // However, we ensure mounted state is stable.
  }, [])

  const createCustomIcon = (station: any) => {
    const color = station.status === 'Available' ? '#10b981' : station.status === 'Full' ? '#f97316' : '#94a3b8';
    const iconHtml = `
      <div class="flex items-center justify-center w-10 h-10 rounded-2xl bg-white border-2 border-white shadow-xl overflow-hidden" style="background-color: ${color}">
        ${station.type === 'EV' ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-zap"><path d="M13 2 L3 14 L12 14 L11 22 L21 10 L12 10 Z"></path></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-fuel"><line x1="3" x2="15" y1="22" y2="22"></line><line x1="4" x2="14" y1="9" y2="9"></line><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"></path></svg>'}
      </div>
    `;

    return new L.DivIcon({
      html: iconHtml,
      className: 'custom-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 40],
    });
  }

  if (!mounted) return null

  return (
    <MapContainer 
      center={[40.7128, -74.0060]} 
      zoom={13} 
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
      className="z-0"
      scrollWheelZoom={true}
      suppressHydrationWarning
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {stations.map((station) => (
        <Marker 
          key={`station-marker-${station.id}`} 
          position={[station.lat, station.lng]} 
          icon={createCustomIcon(station)}
          eventHandlers={{
            click: () => onSelectStation(station),
          }}
        >
          <Popup className="custom-popup">
            <div className="p-1">
              <p className="font-bold text-slate-900">{station.name}</p>
              <p className="text-xs text-emerald-600 font-bold">{station.price}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

export default memo(MapInstance);
