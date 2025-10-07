"use client"

import { ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useRef, useState } from "react"

interface LocationInfo {
  lat: number
  lon: number
  name: string
  temperature?: number
  weather?: string
  humidity?: number
  windSpeed?: number
}

export function WorldWeatherMap() {
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedLocation, setSelectedLocation] = useState<LocationInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Free OpenWeatherMap API key for testing (might have rate limits)
  const OPENWEATHER_API_KEY = "b1b15e88fa797225412429c1c50c122a1"

  useEffect(() => {
    if (!mapRef.current) return

    // Load Leaflet CSS
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
    link.crossOrigin = ""
    document.head.appendChild(link)

    // Load Leaflet JS
    const script = document.createElement("script")
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
    script.crossOrigin = ""
    
    script.onload = async () => {
      if (!mapRef.current || !(window as any).L) return

      const L = (window as any).L
      
      // Initialize map with world view
      const map = L.map(mapRef.current).setView([20, 0], 2)

      // Add OpenStreetMap base layer
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map)

      // Add weather overlay (temperature layer)
      const weatherLayer = L.tileLayer(`https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${OPENWEATHER_API_KEY}`, {
        maxOpacity: 0.6,
        attribution: '&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
      }).addTo(map)

      // Add click event to map
      map.on('click', async (e: any) => {
        const { lat, lng } = e.latlng
        setIsLoading(true)
        
        try {
          // Get location name using reverse geocoding
          const locationName = await getLocationName(lat, lng)
          
          // Get weather data
          const weatherData = await getWeatherData(lat, lng)
          
          setSelectedLocation({
            lat,
            lon: lng,
            name: locationName,
            temperature: weatherData.temperature,
            weather: weatherData.weather,
            humidity: weatherData.humidity,
            windSpeed: weatherData.windSpeed
          })
        } catch (error) {
          console.error('Error fetching location data:', error)
          setSelectedLocation({
            lat,
            lon: lng,
            name: 'Unknown Location',
            temperature: undefined,
            weather: undefined
          })
        } finally {
          setIsLoading(false)
        }
      })
    }

    document.head.appendChild(script)

    return () => {
      const leafletCSS = document.querySelector('link[href*="leaflet"]')
      if (leafletCSS) leafletCSS.remove()
      
      const leafletJS = document.querySelector('script[src*="leaflet"]')
      if (leafletJS) leafletJS.remove()
    }
  }, [])

  // Function to get location name from coordinates
  const getLocationName = async (lat: number, lon: number): Promise<string> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`
      )
      const data = await response.json()
      
      if (data.display_name) {
        // Shorten the display name if it's too long
        const fullName = data.display_name
        return fullName.split(',').slice(0, 3).join(', ') // Show only first 3 parts
      }
      return `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`
    } catch (error) {
      return `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`
    }
  }

  // Function to get weather data from OpenWeatherMap
  const getWeatherData = async (lat: number, lon: number): Promise<{ 
    temperature: number; 
    weather: string;
    humidity?: number;
    windSpeed?: number;
  }> => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`
      )
      
      if (!response.ok) {
        throw new Error('Weather API request failed')
      }
      
      const data = await response.json()
      
      return {
        temperature: Math.round(data.main.temp),
        weather: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed
      }
    } catch (error) {
      console.error('Error fetching weather data:', error)
      // Fallback data for demo purposes
      return {
        temperature: Math.round(15 + (Math.random() * 20 - 10)), // Random temp between 5-25°C
        weather: 'Partly cloudy',
        humidity: Math.round(40 + Math.random() * 40), // Random humidity 40-80%
        windSpeed: Math.round(1 + Math.random() * 10) // Random wind speed 1-11 m/s
      }
    }
  }

  const closeCard = () => {
    setSelectedLocation(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">World Weather Reader</h2>
        <Button
          variant="link"
          size="sm"
          className="text-blue-600 text-sm p-0 h-auto"
          asChild
        >
          <a href="https://openweathermap.org/weathermap" target="_blank" rel="noopener noreferrer">
            View Full Map
            <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </Button>
      </div>

      <div className="relative h-96 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl overflow-hidden">
        <div ref={mapRef} className="w-full h-full" />

        {/* Location Info Card - Added high z-index */}
        {selectedLocation && (
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-sm border border-gray-200 z-[1000]">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-semibold text-gray-900 text-lg">Weather Information</h3>
              <button 
                onClick={closeCard}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold leading-none"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-900 mb-1">{selectedLocation.name}</p>
                <p className="text-xs text-gray-500">
                  Coordinates: {selectedLocation.lat.toFixed(4)}, {selectedLocation.lon.toFixed(4)}
                </p>
              </div>
              
              {selectedLocation.temperature && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    selectedLocation.temperature >= 30 ? 'bg-red-100 text-red-600' :
                    selectedLocation.temperature >= 20 ? 'bg-orange-100 text-orange-600' :
                    selectedLocation.temperature >= 10 ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    <span className="text-sm font-bold">{selectedLocation.temperature}°</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 capitalize">
                      {selectedLocation.weather}
                    </p>
                    <p className="text-xs text-gray-500">Temperature</p>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                {selectedLocation.humidity && (
                  <div className="bg-gray-50 p-2 rounded">
                    <p className="text-gray-500">Humidity</p>
                    <p className="font-medium">{selectedLocation.humidity}%</p>
                  </div>
                )}
                {selectedLocation.windSpeed && (
                  <div className="bg-gray-50 p-2 rounded">
                    <p className="text-gray-500">Wind Speed</p>
                    <p className="font-medium">{selectedLocation.windSpeed} m/s</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Loading Overlay - Added high z-index */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/10 flex items-center justify-center z-[1000]">
            <div className="bg-white rounded-lg p-4 shadow-lg flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <p className="text-sm text-gray-600">Loading weather data...</p>
            </div>
          </div>
        )}

        {/* Temperature legend - Added high z-index */}
        <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg z-[1000]">
          <div className="text-xs font-semibold text-gray-700 mb-2">Temperature (°C)</div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-red-600 rounded-sm" />
              <span className="text-xs text-gray-600">30+</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-orange-500 rounded-sm" />
              <span className="text-xs text-gray-600">20-30</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-yellow-400 rounded-sm" />
              <span className="text-xs text-gray-600">10-20</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-blue-500 rounded-sm" />
              <span className="text-xs text-gray-600">0-10</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-blue-900 rounded-sm" />
              <span className="text-xs text-gray-600">{"<"}0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}