"use client"

import { useState, useEffect } from "react"
import {
  Cloud,
  CloudRain,
  CloudLightning,
  Sun,
  Wind,
  Droplets,
  Grid3x3,
  User,
  Bell,
  TrendingUp,
  Settings,
  RefreshCw,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  icon: string;
}

interface ForecastDay {
  day: string;
  condition: string;
  temp: number;
  icon: string;
}

interface WeatherSidebarProps {
  location: string;
}

const weatherService = {
  async getCurrentWeather(city: string, country?: string): Promise<WeatherData> {
    const API_KEY = '239396be5263b7fc85a0ababb5441a4c';
    
    try {
      const query = encodeURIComponent(country ? `${city},${country}` : city);
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${API_KEY}&units=metric&lang=en`
      );
      
      if (!response.ok) {
        throw new Error('API Error');
      }
      
      const data = await response.json();
      
      return {
        location: `${data.name}, ${data.sys.country}`,
        temperature: Math.round(data.main.temp),
        condition: data.weather[0].main,
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6),
        precipitation: data.rain ? data.rain['1h'] || 0 : 0,
        icon: data.weather[0].icon
      };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  async getForecast(city: string, country?: string): Promise<ForecastDay[]> {
    const API_KEY = '239396be5263b7fc85a0ababb5441a4c';
    
    try {
      const query = encodeURIComponent(country ? `${city},${country}` : city);
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${query}&appid=${API_KEY}&units=metric&lang=en`
      );
      
      if (!response.ok) {
        throw new Error('Forecast Error');
      }
      
      const data = await response.json();
      const forecastDays: ForecastDay[] = [];
      
      // Take one point per day
      for (let i = 0; i < data.list.length; i += 8) {
        const item = data.list[i];
        if (!item) continue;
        
        const date = new Date(item.dt * 1000);
        forecastDays.push({
          day: date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }),
          condition: item.weather[0].main,
          temp: Math.round(item.main.temp),
          icon: item.weather[0].icon
        });
        
        if (forecastDays.length >= 5) break;
      }

      return forecastDays;
    } catch (error) {
      console.error('Forecast error:', error);
      throw error;
    }
  }
};

const getWeatherIconComponent = (condition: string) => {
  switch (condition.toLowerCase()) {
    case 'clouds':
      return Cloud;
    case 'rain':
      return CloudRain;
    case 'thunderstorm':
      return CloudLightning;
    case 'clear':
      return Sun;
    default:
      return Cloud;
  }
};

const getWeatherIconUrl = (iconCode: string) => {
  return `https://openweathermap.org/img/wn/${iconCode}.png`;
};

// Helper function to parse location
const parseLocation = (location: string) => {
  const parts = location.split(',');
  return {
    city: parts[0]?.trim() || '',
    country: parts[1]?.trim() || ''
  };
};

// Fallback data functions
const getFallbackWeatherData = (location: string): WeatherData => ({
  location: location,
  temperature: 20,
  condition: "Clouds",
  description: "partly cloudy",
  humidity: 65,
  windSpeed: 15,
  precipitation: 0,
  icon: "02d"
});

const getFallbackForecastData = (): ForecastDay[] => [
  { day: "Wednesday, July 12 2024", condition: "Clouds", temp: 18, icon: "02d" },
  { day: "Thursday, July 13 2024", condition: "Rain", temp: 16, icon: "10d" },
  { day: "Friday, July 14 2024", condition: "Clear", temp: 22, icon: "01d" },
  { day: "Saturday, July 15 2024", condition: "Clear", temp: 24, icon: "01d" },
  { day: "Sunday, July 16 2024", condition: "Clouds", temp: 20, icon: "03d" },
];

export function WeatherSidebar({ location }: WeatherSidebarProps) {
  const [activeTab, setActiveTab] = useState("4 Days");
  const [tempUnit, setTempUnit] = useState("celsius");
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWeatherData();
  }, [location]);

  const loadWeatherData = async () => {
    setIsLoading(true);
    try {
      const { city, country } = parseLocation(location);
      
      if (!city) {
        throw new Error('Invalid location format');
      }

      const [weatherData, forecastData] = await Promise.all([
        weatherService.getCurrentWeather(city, country),
        weatherService.getForecast(city, country)
      ]);
      
      setCurrentWeather(weatherData);
      setForecast(forecastData);
      setError(null);
    } catch (err) {
      console.error("Sidebar error:", err);
      setError('Unable to load weather data');
      setCurrentWeather(getFallbackWeatherData(location));
      setForecast(getFallbackForecastData());
    } finally {
      setIsLoading(false);
    }
  };

  const convertTemp = (temp: number, toUnit: string) => {
    if (toUnit === "fahrenheit") {
      return Math.round((temp * 9/5) + 32);
    }
    return temp;
  };

  const formatForecastDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
  };

  return (
    <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 rounded-3xl p-6 shadow-2xl text-white h-[193vh]">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm">°C</span>
            <Switch
              checked={tempUnit === "fahrenheit"}
              onCheckedChange={(checked) => setTempUnit(checked ? "fahrenheit" : "celsius")}
            />
            <span className="text-sm">°F</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={loadWeatherData}
            disabled={isLoading}
            className="text-white hover:bg-white/10"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Current Weather */}
      <div className="text-center mb-8">
        {currentWeather && (
          <>
            <img 
              src={getWeatherIconUrl(currentWeather.icon)} 
              alt="Weather" 
              className="w-24 h-24 mx-auto mb-4"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="text-6xl font-bold mb-2">
              {convertTemp(currentWeather.temperature, tempUnit)}° {tempUnit === "celsius" ? "C" : "F"}
            </div>
            <div className="text-xl text-blue-200 mb-4 capitalize">{currentWeather.description}</div>

            <div className="flex items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4" />
                <span>Wind</span>
                <span className="font-semibold">{currentWeather.windSpeed} Km/h</span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4" />
                <span>Hum</span>
                <span className="font-semibold">{currentWeather.humidity}%</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Weather Alerts */}
      {currentWeather?.precipitation > 10 && (
        <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-xl">
          <div className="flex items-center gap-2 text-yellow-200">
            <CloudRain className="w-4 h-4" />
            <span className="text-sm font-medium">Rain Advisory</span>
          </div>
          <p className="text-xs text-yellow-100 mt-1">
            Expected precipitation: {currentWeather.precipitation}mm
          </p>
        </div>
      )}

      {/* Weather Forecast Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Weather Forecast</h3>
          <div className="text-xs text-white/60">
            {tempUnit === "celsius" ? "Celsius" : "Fahrenheit"}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {["4 Days", "15 Days", "30 Days"].map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 ${
                activeTab === tab
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-white/10 hover:bg-white/20 text-white/80"
              }`}
            >
              {tab}
            </Button>
          ))}
        </div>

        {/* Forecast List */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/10 rounded-xl animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded"></div>
                    <div>
                      <div className="h-4 bg-white/20 rounded w-20 mb-2"></div>
                      <div className="h-3 bg-white/20 rounded w-16"></div>
                    </div>
                  </div>
                  <div className="h-6 bg-white/20 rounded w-12"></div>
                </div>
              ))}
            </div>
          ) : (
            forecast.slice(0, activeTab === "4 Days" ? 4 : activeTab === "15 Days" ? 15 : 5).map((forecast, index) => {
              const Icon = getWeatherIconComponent(forecast.condition);
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/15 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={getWeatherIconUrl(forecast.icon)} 
                      alt={forecast.condition}
                      className="w-8 h-8"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <Icon className="w-8 h-8 text-blue-300" />
                    <div>
                      <div className="font-medium text-sm">{formatForecastDate(forecast.day)}</div>
                      <div className="text-xs text-blue-200 capitalize">{forecast.condition}</div>
                    </div>
                  </div>
                  <div className="text-xl font-semibold">
                    {convertTemp(forecast.temp, tempUnit)}° {tempUnit === "celsius" ? "C" : "F"}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl">
          <p className="text-sm text-red-200">{error}</p>
        </div>
      )}

      
    </div>
  );
}