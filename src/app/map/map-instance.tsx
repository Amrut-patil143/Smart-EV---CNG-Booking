"use client"

import { useEffect, useRef, memo } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapInstanceProps {
  stations: any[]
  onSelectStation: (station: any) => void
  center?: [number, number]
  userLocation?: [number, number] | null
}

/**
 * MapInstance handles the Leaflet map lifecycle using vanilla Leaflet.
 * This pattern is more stable in Next.js/React 18 than MapContainer.
 */
function MapInstance({ stations, onSelectStation, center, userLocation }: MapInstanceProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const userMarkerRef = useRef<L.Marker | null>(null)

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    // Initialize map with provided center or default
    const map = L.map(mapContainerRef.current, {
      center: center || [20.5937, 78.9629], // Default to center of India if none provided
      zoom: 13,
      zoomControl: false,
      scrollWheelZoom: true,
    })

    // Add Tile Layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map)

    mapInstanceRef.current = map

    // Fix marker icon issue
    delete (L.Icon.Default.prototype as any)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    })

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  // Handle camera/center updates dynamically
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.setView(center, mapInstanceRef.current.getZoom())
    }
  }, [center])

  // Handle user location marker
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    if (userLocation) {
      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng(userLocation)
      } else {
        const userIcon = L.divIcon({
          className: 'user-location-marker',
          html: `
            <div class="relative flex items-center justify-center">
              <div class="absolute w-6 h-6 bg-blue-500 rounded-full opacity-30 animate-ping"></div>
              <div class="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg"></div>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
        userMarkerRef.current = L.marker(userLocation, { icon: userIcon, zIndexOffset: 1000 }).addTo(map)
      }
    } else if (userMarkerRef.current) {
      userMarkerRef.current.remove()
      userMarkerRef.current = null
    }
  }, [userLocation])

  // Manage markers independently when stations or selection handler changes
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    // Remove old markers
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    // Add new markers
    stations.forEach(station => {
      const color = (station.status === 'Available' || station.status === 'Active') ? '#10b981' : station.status === 'Full' ? '#f97316' : '#94a3b8';
      const iconHtml = `
        <div class="flex items-center justify-center w-10 h-10 rounded-2xl bg-white border-2 border-white shadow-xl overflow-hidden" style="background-color: ${color}">
          ${station.type === 'EV' ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 L3 14 L12 14 L11 22 L21 10 L12 10 Z"></path></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="15" y1="22" y2="22"></line><line x1="4" x2="14" y1="9" y2="9"></line><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"></path></svg>'}
        </div>
      `;

      const marker = L.marker([station.lat, station.lng], {
        icon: new L.DivIcon({
          html: iconHtml,
          className: 'custom-marker',
          iconSize: [40, 40],
          iconAnchor: [20, 40],
        })
      })
      .on('click', () => onSelectStation(station))
      .addTo(map);

      marker.bindPopup(`
        <div class="p-1">
          <p style="margin: 0; font-weight: bold; color: #0f172a;">${station.name}</p>
          <p style="margin: 4px 0 0 0; font-size: 12px; color: #10b981; font-weight: bold;">${station.price}</p>
        </div>
      `)

      markersRef.current.push(marker)
    })
  }, [stations, onSelectStation])

  return <div ref={mapContainerRef} className="h-full w-full z-0" />
}

export default memo(MapInstance)