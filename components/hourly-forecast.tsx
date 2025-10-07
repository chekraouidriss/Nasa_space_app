"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { ChevronDown, Search, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect, useMemo } from "react"
import { Input } from "@/components/ui/input"

// OpenWeatherMap API
const OPENWEATHER_API_KEY = "b1b15e88fa797225412429c1c50c122a1"
const OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5"

// Countries with their capital and major cities
const countriesWithCities = [
  {
    country: "Morocco",
    cities: [
      { name: "Rabat", value: "Rabat", lat: 34.0209, lon: -6.8416 },
      { name: "Casablanca", value: "Casablanca", lat: 33.5731, lon: -7.5898 },
      { name: "Marrakech", value: "Marrakech", lat: 31.6295, lon: -7.9811 },
      { name: "Fes", value: "Fes", lat: 34.0181, lon: -5.0078 },
      { name: "Tangier", value: "Tangier", lat: 35.7595, lon: -5.8340 },
      { name: "Agadir", value: "Agadir", lat: 30.4278, lon: -9.5981 }
    ]
  },              
  {
    country: "United States",
    cities: [
      { name: "Washington D.C.", value: "Washington", lat: 38.9072, lon: -77.0369 },
      { name: "New York", value: "New York", lat: 40.7128, lon: -74.0060 },
      { name: "Los Angeles", value: "Los Angeles", lat: 34.0522, lon: -118.2437 },
      { name: "Chicago", value: "Chicago", lat: 41.8781, lon: -87.6298 }
    ]
  },
  {
    country: "United Kingdom",
    cities: [
      { name: "London", value: "London", lat: 51.5074, lon: -0.1278 },
      { name: "Manchester", value: "Manchester", lat: 53.4808, lon: -2.2426 },
      { name: "Birmingham", value: "Birmingham", lat: 52.4862, lon: -1.8904 }
    ]
  },
  {
    country: "Japan",
    cities: [
      { name: "Tokyo", value: "Tokyo", lat: 35.6762, lon: 139.6503 },
      { name: "Osaka", value: "Osaka", lat: 34.6937, lon: 135.5023 },
      { name: "Kyoto", value: "Kyoto", lat: 35.0116, lon: 135.7681 }
    ]
  },
  {
    country: "France",
    cities: [
      { name: "Paris", value: "Paris", lat: 48.8566, lon: 2.3522 },
      { name: "Marseille", value: "Marseille", lat: 43.2965, lon: 5.3698 },
      { name: "Lyon", value: "Lyon", lat: 45.7640, lon: 4.8357 }
    ]
  },
  {
    country: "Germany",
    cities: [
      { name: "Berlin", value: "Berlin", lat: 52.5200, lon: 13.4050 },
      { name: "Munich", value: "Munich", lat: 48.1351, lon: 11.5820 },
      { name: "Hamburg", value: "Hamburg", lat: 53.5511, lon: 9.9937 }
    ]
  },
  {
    country: "Canada",
    cities: [
      { name: "Ottawa", value: "Ottawa", lat: 45.4215, lon: -75.6972 },
      { name: "Toronto", value: "Toronto", lat: 43.6532, lon: -79.3832 },
      { name: "Vancouver", value: "Vancouver", lat: 49.2827, lon: -123.1207 }
    ]
  },
  {
    country: "Australia",
    cities: [
      { name: "Canberra", value: "Canberra", lat: -35.2809, lon: 149.1300 },
      { name: "Sydney", value: "Sydney", lat: -33.8688, lon: 151.2093 },
      { name: "Melbourne", value: "Melbourne", lat: -37.8136, lon: 144.9631 }
    ]
  },
  {
    country: "Bangladesh",
    cities: [
      { name: "Dhaka", value: "Dhaka", lat: 23.8103, lon: 90.4125 },
      { name: "Chittagong", value: "Chittagong", lat: 22.3569, lon: 91.7832 },
      { name: "Rajshahi", value: "Rajshahi", lat: 24.3745, lon: 88.6042 }
    ]
  },
  {
    country: "India",
    cities: [
      { name: "New Delhi", value: "New Delhi", lat: 28.6139, lon: 77.2090 },
      { name: "Mumbai", value: "Mumbai", lat: 19.0760, lon: 72.8777 },
      { name: "Bangalore", value: "Bangalore", lat: 12.9716, lon: 77.5946 }
    ]
  },
  {
    country: "Brazil",
    cities: [
      { name: "Brasília", value: "Brasilia", lat: -15.7975, lon: -47.8919 },
      { name: "São Paulo", value: "Sao Paulo", lat: -23.5505, lon: -46.6333 },
      { name: "Rio de Janeiro", value: "Rio de Janeiro", lat: -22.9068, lon: -43.1729 }
    ]
  }
]

interface WeatherData {
  time: string
  temp: number
  chanceOfRain: number
  actualRain?: number
  date?: string
}

interface City {
  name: string
  value: string
  lat: number
  lon: number
}

export function HourlyForecast() {
  // State management
  const [selectedCountry, setSelectedCountry] = useState(countriesWithCities[0].country)
  const [selectedCity, setSelectedCity] = useState<City>(countriesWithCities[0].cities[0])
  const [selectedMonth, setSelectedMonth] = useState<string>("")
  const [weatherData, setWeatherData] = useState<WeatherData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCountryDropdown, setShowCountryDropdown] = useState(false)
  const [showCityDropdown, setShowCityDropdown] = useState(false)
  const [showDateDropdown, setShowDateDropdown] = useState(false)
  const [searchCountry, setSearchCountry] = useState("")
  const [searchCity, setSearchCity] = useState("")

  // Generate months and years for dropdown
  const { months, years } = useMemo(() => {
    const currentDate = new Date()
    const currentYear = currentDate.getFullYear()
    const currentMonth = currentDate.getMonth()
    
    const months = []
    const years = [currentYear, currentYear + 1]
    
    // Generate next 12 months
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentYear, currentMonth + i, 1)
      months.push({
        value: date.toISOString().slice(0, 7), // YYYY-MM format
        label: date.toLocaleString('default', { month: 'long', year: 'numeric' })
      })
    }
    
    return { months, years }
  }, [])

  // Set initial month to current month
  useEffect(() => {
    if (months.length > 0 && !selectedMonth) {
      setSelectedMonth(months[0].value)
    }
  }, [months, selectedMonth])

  // Filter countries and cities based on search
  const filteredCountries = useMemo(() => {
    return countriesWithCities.filter(country => 
      country.country.toLowerCase().includes(searchCountry.toLowerCase())
    )
  }, [searchCountry])

  const filteredCities = useMemo(() => {
    const country = countriesWithCities.find(c => c.country === selectedCountry)
    if (!country) return []
    return country.cities.filter(city =>
      city.name.toLowerCase().includes(searchCity.toLowerCase())
    )
  }, [selectedCountry, searchCity])

  // Generate forecast data for the selected period
  const generateForecastData = async (city: City, monthYear: string) => {
    setIsLoading(true)
    setError(null)

    try {
      // Parse the selected month and year
      const [year, month] = monthYear.split('-').map(Number)
      const daysInMonth = new Date(year, month, 0).getDate()
      
      // For demo purposes, generate realistic data based on season and location
      const baseTemp = getBaseTemperature(city.lat, month)
      const isRainySeason = isRainyMonth(city.lat, month)
      
      const forecastData: WeatherData[] = []
      const today = new Date().getDate()
      
      // Generate daily forecast for the next 30 days or until end of month
      const forecastDays = Math.min(30, daysInMonth - today + 1)
      
      for (let day = 0; day < forecastDays; day++) {
        const currentDate = new Date(year, month - 1, today + day)
        const dateStr = currentDate.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        })
        
        // Generate temperature with seasonal variation
        const dailyVariation = Math.sin(day / 4) * 5 // Simulate weather patterns
        const temp = Math.round(baseTemp + dailyVariation + (Math.random() * 6 - 3))
        
        // Generate rain chance based on season and location
        const baseRainChance = isRainySeason ? 60 : 20
        const rainChance = Math.min(95, Math.max(5, baseRainChance + (Math.random() * 40 - 20)))
        
        forecastData.push({
          time: dateStr,
          temp,
          chanceOfRain: Math.round(rainChance),
          actualRain: rainChance > 50 ? Math.round(Math.random() * 10) : 0,
          date: currentDate.toISOString().split('T')[0]
        })
      }
      
      setWeatherData(forecastData)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate forecast")
      // Fallback to simple demo data
      setWeatherData(generateFallbackData())
    } finally {
      setIsLoading(false)
    }
  }

  // Helper functions for realistic weather generation
  const getBaseTemperature = (lat: number, month: number): number => {
    const isNorthernHemisphere = lat > 0
    let baseTemp = 15 // Default base temperature
    
    if (isNorthernHemisphere) {
      // Northern hemisphere seasons
      if (month >= 3 && month <= 5) baseTemp = 18 // Spring
      else if (month >= 6 && month <= 8) baseTemp = 25 // Summer
      else if (month >= 9 && month <= 11) baseTemp = 16 // Autumn
      else baseTemp = 8 // Winter
    } else {
      // Southern hemisphere seasons (reversed)
      if (month >= 3 && month <= 5) baseTemp = 16 // Autumn
      else if (month >= 6 && month <= 8) baseTemp = 12 // Winter
      else if (month >= 9 && month <= 11) baseTemp = 18 // Spring
      else baseTemp = 25 // Summer
    }
    
    // Adjust for latitude (colder near poles, warmer near equator)
    const latAdjustment = Math.abs(lat) / 90 * 30
    if (lat > 0) baseTemp -= latAdjustment // Northern hemisphere
    else baseTemp += latAdjustment // Southern hemisphere
    
    return baseTemp
  }

  const isRainyMonth = (lat: number, month: number): boolean => {
    // Simple logic for rainy seasons based on hemisphere and month
    const isNorthernHemisphere = lat > 0
    
    if (isNorthernHemisphere) {
      // Rainy summer for most northern regions
      return month >= 6 && month <= 8
    } else {
      // Rainy winter for most southern regions
      return month >= 12 || month <= 2
    }
  }

  const generateFallbackData = (): WeatherData[] => {
    return Array.from({ length: 30 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() + i)
      return {
        time: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        temp: Math.floor(Math.random() * 20) + 10,
        chanceOfRain: Math.floor(Math.random() * 100),
        actualRain: Math.floor(Math.random() * 5),
        date: date.toISOString().split('T')[0]
      }
    })
  }

  // Fetch data when city or month changes
  useEffect(() => {
    if (selectedCity && selectedMonth) {
      generateForecastData(selectedCity, selectedMonth)
    }
  }, [selectedCity, selectedMonth])

  const handleCountrySelect = (country: string) => {
    setSelectedCountry(country)
    const countryData = countriesWithCities.find(c => c.country === country)
    if (countryData && countryData.cities.length > 0) {
      setSelectedCity(countryData.cities[0])
    }
    setShowCountryDropdown(false)
    setSearchCountry("")
  }

  const handleCitySelect = (city: City) => {
    setSelectedCity(city)
    setShowCityDropdown(false)
    setSearchCity("")
  }

  const handleMonthSelect = (monthValue: string) => {
    setSelectedMonth(monthValue)
    setShowDateDropdown(false)
  }

  // Rain prediction analysis
  const paradeRainAnalysis = () => {
    if (weatherData.length === 0) return { willRain: false, mightRain: false, bestDays: [] }
    
    const highRiskDays = weatherData.filter(day => day.chanceOfRain > 70)
    const mediumRiskDays = weatherData.filter(day => day.chanceOfRain > 40 && day.chanceOfRain <= 70)
    const bestDays = weatherData.filter(day => day.chanceOfRain < 30).slice(0, 3)
    
    return {
      willRain: highRiskDays.length > 0,
      mightRain: mediumRiskDays.length > 0,
      highRiskDays,
      bestDays
    }
  }

  const { willRain, mightRain, bestDays } = paradeRainAnalysis()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Weather Forecast</h2>
          <p className="text-gray-600">"Will it rain in my parade?" - Next 30 days forecast</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Country Dropdown */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => setShowCountryDropdown(!showCountryDropdown)}
          >
            {selectedCountry}
            <ChevronDown className="w-4 h-4" />
          </Button>
          
          {showCountryDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto">
              <div className="p-2 border-b">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search countries..."
                    className="pl-8"
                    value={searchCountry}
                    onChange={(e) => setSearchCountry(e.target.value)}
                  />
                </div>
              </div>
              <div className="py-1">
                {filteredCountries.map((countryData) => (
                  <button
                    key={countryData.country}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    onClick={() => handleCountrySelect(countryData.country)}
                  >
                    {countryData.country}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* City Dropdown */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => setShowCityDropdown(!showCityDropdown)}
          >
            {selectedCity.name}
            <ChevronDown className="w-4 h-4" />
          </Button>
          
          {showCityDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto">
              <div className="p-2 border-b">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search cities..."
                    className="pl-8"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                  />
                </div>
              </div>
              <div className="py-1">
                {filteredCities.map((city) => (
                  <button
                    key={city.value}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    onClick={() => handleCitySelect(city)}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Month/Year Dropdown */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">Forecast Period</label>
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => setShowDateDropdown(!showDateDropdown)}
          >
            {months.find(m => m.value === selectedMonth)?.label || "Select month"}
            <Calendar className="w-4 h-4" />
          </Button>
          
          {showDateDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-20">
              <div className="py-1">
                {months.map((month) => (
                  <button
                    key={month.value}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    onClick={() => handleMonthSelect(month.value)}
                  >
                    {month.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
          <div className="text-sm text-blue-800">
            <div className="font-semibold">Forecast Range</div>
            <div>Next 30 days from selected month</div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="text-yellow-800 text-sm">
              <strong>Note:</strong> {error} - Showing simulated forecast data
            </div>
          </div>
        </div>
      )}

      {/* Weather Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="h-80">
          {isLoading ? (
            <div className="h-full flex items-center justify-center text-gray-500">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                Loading forecast data for {selectedCity.name}...
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weatherData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fill: "#6b7280", fontSize: 12 }} 
                  axisLine={{ stroke: "#e5e7eb" }} 
                  interval={Math.floor(weatherData.length / 10)}
                />
                <YAxis
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  axisLine={{ stroke: "#e5e7eb" }}
                  label={{ value: "°C", angle: -90, position: "insideLeft", fill: "#6b7280" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "8px 12px",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  formatter={(value: any, name: string) => {
                    if (name === "temp") return [`${value}°C`, "Temperature"]
                    if (name === "chanceOfRain") return [`${value}%`, "Chance of Rain"]
                    if (name === "actualRain") return [`${value}mm`, "Rainfall"]
                    return [value, name]
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="temp"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6", r: 3 }}
                  activeDot={{ r: 5 }}
                  name="Temperature"
                />
                <Line
                  type="monotone"
                  dataKey="chanceOfRain"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ fill: "#f59e0b", r: 2 }}
                  name="Chance of Rain"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Rain Analysis Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
          Rain Risk Analysis
          </h3>
          <div className="space-y-3">
            <div className={`p-3 rounded-lg ${
              willRain ? 'bg-red-100 border border-red-200' : 'bg-green-100 border border-green-200'
            }`}>
              <div className="font-medium text-sm">
                {willRain ? "High rain risk expected" : " Low rain risk expected"}
              </div>
              <div className="text-sm text-gray-700 mt-1">
                {willRain 
                  ? "Multiple days with high chance of rain detected" 
                  : "Most days show low probability of rain"}
              </div>
            </div>
            
            {bestDays.length > 0 && (
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="font-medium text-sm text-green-700 mb-2">
                  Best days for your parade:
                </div>
                <div className="text-sm text-gray-700 space-y-1">
                  {bestDays.map((day, index) => (
                    <div key={index}>
                      {day.time}: {day.temp}°C, {day.chanceOfRain}% rain chance
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Forecast Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Location:</span>
              <span className="font-medium">{selectedCity.name}, {selectedCountry}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Forecast Period:</span>
              <span className="font-medium">
                {months.find(m => m.value === selectedMonth)?.label} (30 days)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Average Temperature:</span>
              <span className="font-medium">
                {weatherData.length > 0 
                  ? Math.round(weatherData.reduce((sum, day) => sum + day.temp, 0) / weatherData.length) 
                  : 0}°C
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">High Rain Risk Days:</span>
              <span className="font-medium text-red-600">
                {weatherData.filter(day => day.chanceOfRain > 70).length} days
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}