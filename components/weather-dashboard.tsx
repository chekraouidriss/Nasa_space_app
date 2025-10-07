"use client"

import { useState } from "react"
import { MainWeatherCard } from "./main-weather-card"
import { HourlyForecast } from "./hourly-forecast"
import { MonthlyRainfall } from "./monthly-rainfall"
import { WorldWeatherMap } from "./world-weather-map"
import { WeatherSidebar } from "./weather-sidebar"

export function WeatherDashboard() {
  const [currentLocation, setCurrentLocation] = useState("Paris, FR")

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans  from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        
        {/* Main Content */}
        <div className="space-y-6">
          {/* Main Weather Card */}
          <div className="lg:col-span-2">
            <MainWeatherCard 
              location={currentLocation}
              onLocationChange={setCurrentLocation}
            />
          </div>

          {/* Hourly Forecast */}
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <HourlyForecast />
          </div>

          {/* Rainfall and Map Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6  w-full">
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <MonthlyRainfall />
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <WorldWeatherMap />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <WeatherSidebar location={currentLocation} />
        </div>

      </div>
    </div>
  )
}
