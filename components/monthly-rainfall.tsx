"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { useEffect, useState } from "react"

interface MonthlyData {
  month: string
  rain: number
  sun: number
  monthName: string
}

interface CityCoordinates {
  city: string
  country: string
  lat: number
  lon: number
}

// Predefined cities with coordinates
const CITIES: CityCoordinates[] = [
  { city: "Agadir", country: "Morocco", lat: 30.4278, lon: -9.5981 },
  { city: "Casablanca", country: "Morocco", lat: 33.5731, lon: -7.5898 },
  { city: "Marrakech", country: "Morocco", lat: 31.6295, lon: -7.9811 },
  { city: "Rabat", country: "Morocco", lat: 34.0209, lon: -6.8416 },
  { city: "London", country: "UK", lat: 51.5074, lon: -0.1278 },
  { city: "Manchester", country: "UK", lat: 53.4808, lon: -2.2426 },
  { city: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503 },
  { city: "Osaka", country: "Japan", lat: 34.6937, lon: 135.5023 },
  { city: "New York", country: "USA", lat: 40.7128, lon: -74.0060 },
  { city: "Los Angeles", country: "USA", lat: 34.0522, lon: -118.2437 },
  { city: "Paris", country: "France", lat: 48.8566, lon: 2.3522 },
  { city: "Marseille", country: "France", lat: 43.2965, lon: 5.3698 },
  { city: "Madrid", country: "Spain", lat: 40.4168, lon: -3.7038 },
  { city: "Barcelona", country: "Spain", lat: 41.3851, lon: 2.1734 },
  { city: "Rome", country: "Italy", lat: 41.9028, lon: 12.4964 },
  { city: "Milan", country: "Italy", lat: 45.4642, lon: 9.1900 },
  { city: "Berlin", country: "Germany", lat: 52.5200, lon: 13.4050 },
  { city: "Munich", country: "Germany", lat: 48.1351, lon: 11.5820 },
  { city: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093 },
  { city: "Melbourne", country: "Australia", lat: -37.8136, lon: 144.9631 }
]

// Get unique countries from cities
const COUNTRIES = Array.from(new Set(CITIES.map(city => city.country))).sort()

// Generate years from 2010 to current year
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR - 2010 + 1 }, (_, i) => CURRENT_YEAR - i)

export function MonthlyRainfall() {
  const [selectedCity, setSelectedCity] = useState("Agadir")
  const [selectedCountry, setSelectedCountry] = useState("Morocco")
  const [selectedYear, setSelectedYear] = useState(2023)
  const [data, setData] = useState<MonthlyData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Filter cities based on selected country
  const filteredCities = CITIES.filter(city => city.country === selectedCountry)

  // Find coordinates for selected city
  const cityCoords = filteredCities.find(city => city.city === selectedCity) || filteredCities[0]

  useEffect(() => {
    if (cityCoords) {
      fetchMonthlyData()
    }
  }, [selectedCity, selectedCountry, selectedYear])

  const fetchMonthlyData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const monthlyData = await fetchAllMonthsData(cityCoords.lat, cityCoords.lon, selectedYear)
      setData(monthlyData)
      
    } catch (err) {
      setError('Failed to load climate data from API')
      console.error('Error fetching data:', err)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const fetchMonthData = async (lat: number, lon: number, month: number, year: number): Promise<MonthlyData> => {
    // Calculate start and end dates for the month
    const startDate = new Date(year, month, 1)
    const endDate = new Date(year, month + 1, 0)

    const startStr = startDate.toISOString().split('T')[0]
    const endStr = endDate.toISOString().split('T')[0]

    const response = await fetch(
      `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${startStr}&end_date=${endStr}&daily=precipitation_sum,sunshine_duration&timezone=auto`
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()

    // Calculate monthly totals from API data
    const monthlyRainfall = data.daily.precipitation_sum.reduce((sum: number, day: number) => sum + day, 0)
    const monthlySunHours = data.daily.sunshine_duration.reduce((sum: number, day: number) => sum + day, 0) / 3600

    return {
      month: month.toString(),
      monthName: startDate.toLocaleString('en', { month: 'short' }),
      rain: Math.round(monthlyRainfall * 10) / 10,
      sun: Math.round(monthlySunHours)
    }
  }

  const fetchAllMonthsData = async (lat: number, lon: number, year: number): Promise<MonthlyData[]> => {
    const monthlyData: MonthlyData[] = []
    
    // Fetch data for all months
    for (let month = 0; month < 12; month++) {
      try {
        const monthData = await fetchMonthData(lat, lon, month, year)
        monthlyData.push(monthData)
      } catch (error) {
        console.error(`Error fetching month ${month}:`, error)
        throw new Error(`Failed to fetch data for ${new Date(year, month, 1).toLocaleString('en', { month: 'long' })}`)
      }
    }
    
    return monthlyData
  }

  // Reset city when country changes
  const handleCountryChange = (country: string) => {
    setSelectedCountry(country)
    const citiesInCountry = CITIES.filter(city => city.country === country)
    if (citiesInCountry.length > 0) {
      setSelectedCity(citiesInCountry[0].city)
    }
  }

  // Calculate statistics from API data
  const annualRain = data.reduce((sum, month) => sum + month.rain, 0)
  const annualSun = data.reduce((sum, month) => sum + month.sun, 0)
  const rainyMonths = data.filter(month => month.rain > 10).length

  return (
    <div>
      {/* Controls Section */}
      <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex flex-col gap-2">
          <label htmlFor="country-select" className="text-sm font-medium text-gray-700">
            Country
          </label>
          <select
            id="country-select"
            value={selectedCountry}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {COUNTRIES.map(country => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="city-select" className="text-sm font-medium text-gray-700">
            City
          </label>
          <select
            id="city-select"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-32"
          >
            {filteredCities.map(city => (
              <option key={city.city} value={city.city}>
                {city.city}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="year-select" className="text-sm font-medium text-gray-700">
            Year
          </label>
          <select
            id="year-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {YEARS.map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        
      </div>

      {/* Chart Section */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Monthly Rainfall - {cityCoords?.city}, {selectedCountry} ({selectedYear})
        </h2>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-600 rounded-sm" />
            <span className="text-gray-600">Rain (mm)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-300 rounded-sm" />
            <span className="text-gray-600">Sun (hours)</span>
          </div>
        </div>
      </div>

      {loading && (
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-600">Loading climate data from API...</p>
            <p className="text-sm text-gray-500">Fetching data for {selectedYear}</p>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="h-64 flex items-center justify-center">
          <div className="text-center text-red-600">
            <p className="text-lg font-medium">No Data Available</p>
            <p className="text-sm text-gray-600 mt-1">
              Could not fetch climate data for {selectedYear}.<br />
              Try a different year or check your connection.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis 
                  dataKey="monthName" 
                  tick={{ fill: "#6b7280", fontSize: 12 }} 
                  axisLine={{ stroke: "#e5e7eb" }} 
                />
                <YAxis 
                  tick={{ fill: "#6b7280", fontSize: 12 }} 
                  axisLine={{ stroke: "#e5e7eb" }} 
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "8px 12px",
                  }}
                  formatter={(value, name) => {
                    if (name === "rain") return [`${value} mm`, "Rainfall"]
                    if (name === "sun") return [`${value} hours`, "Sunshine"]
                    return [value, name]
                  }}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Bar dataKey="rain" fill="#2563eb" radius={[4, 4, 0, 0]} name="Rainfall" />
                <Bar dataKey="sun" fill="#93c5fd" radius={[4, 4, 0, 0]} name="Sunshine" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Data summary from API */}
          <div className="mt-4 grid grid-cols-3 gap-4 text-center text-sm">
            <div className="bg-blue-50 p-3 rounded">
              <p className="text-gray-600">Annual Rain</p>
              <p className="font-semibold text-blue-700">
                {annualRain.toFixed(1)} mm
              </p>
            </div>
            <div className="bg-blue-50 p-3 rounded">
              <p className="text-gray-600">Annual Sun</p>
              <p className="font-semibold text-blue-700">
                {annualSun} hours
              </p>
            </div>
            <div className="bg-blue-50 p-3 rounded">
              <p className="text-gray-600">Rainy Months</p>
              <p className="font-semibold text-blue-700">
                {rainyMonths} months
              </p>
            </div>
          </div>

        
        </>
      )}
    </div>
  )
}