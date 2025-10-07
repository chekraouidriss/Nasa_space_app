"use client"

import { MapPin, ChevronDown, Search, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  icon: string;
}

export interface MainWeatherCardProps {
  location: string;
  onLocationChange: (location: string) => void;
}

const weatherService = {
  async getCurrentWeather(city: string, country?: string): Promise<WeatherData> {
    const API_KEY = '239396be5263b7fc85a0ababb5441a4c';
    
    try {
      const query = encodeURIComponent(country ? `${city},${country}` : city);
      console.log('🔍 Searching weather for:', query);
      
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${API_KEY}&units=metric&lang=en`
      );
      
      console.log('📊 Response status:', response.status);
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Invalid API key. Please check your OpenWeatherMap key.');
        } else if (response.status === 404) {
          throw new Error(`City "${query}" not found. Try: "Paris,FR" or "London,GB"`);
        } else {
          throw new Error(`API Error: ${response.status}`);
        }
      }
      
      const data = await response.json();
      console.log('✅ Data received:', data);
      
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
      console.error('💥 API Error:', error);
      throw error;
    }
  }
};

export function MainWeatherCard({ location, onLocationChange }: MainWeatherCardProps) {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  const popularLocations = [
    "Paris,FR",
    "London,GB",
    "New York,US",
    "Tokyo,JP",
    "Rajshahi,BD",
    "Dhaka,BD"
  ];

  // Initialize time
  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Load weather data
  useEffect(() => {
    loadWeatherData(location);
  }, [location]);

  const loadWeatherData = async (loc: string) => {
    setIsLoading(true);
    setError("");
    try {
      const [city, country] = loc.split(',');
      const data = await weatherService.getCurrentWeather(city.trim(), country?.trim());
      setWeatherData(data);
    } catch (error: any) {
      console.error("Error loading weather data:", error);
      setError(error.message || "Error loading data");
      // Default data in case of error
      setWeatherData({
        location: loc,
        temperature: 20,
        condition: "Clouds",
        description: "cloudy",
        humidity: 65,
        windSpeed: 15,
        precipitation: 0,
        icon: "02d"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const query = searchQuery.trim();
      if (!query.includes(',')) {
        setError('Format: "City,Country" (ex: Paris,FR)');
        return;
      }
      
      try {
        await loadWeatherData(query);
        onLocationChange(query);
        setShowSearch(false);
        setSearchQuery("");
      } catch (error: any) {
        setError(error.message || "Search error");
      }
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getWeatherIcon = (iconCode: string) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  return (
    <div className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 rounded-3xl p-8 shadow-2xl overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-8">
          <div className="flex-1">
            <h1 className="text-white text-3xl font-semibold mb-4">Amazigh Weather Innovation</h1>
            
            <div className="flex items-center gap-2 mb-2">
              {!showSearch ? (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 px-3 py-2 h-auto">
                        <MapPin className="w-4 h-4 mr-2" />
                        {location}
                        <ChevronDown className="w-4 h-4 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {popularLocations.map((loc) => (
                        <DropdownMenuItem key={loc} onClick={() => onLocationChange(loc)}>
                          {loc}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="text-white/90 hover:text-white hover:bg-white/10"
                    onClick={() => setShowSearch(true)}
                  >
                    <Search className="w-4 h-4" />
                  </Button>

                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="text-white/90 hover:text-white hover:bg-white/10"
                    onClick={() => loadWeatherData(location)}
                    disabled={isLoading}
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </>
              ) : (
                <form onSubmit={handleSearch} className="flex gap-2 flex-1">
                  <Input
                    type="text"
                    placeholder="Format: City,Country (ex: Paris,FR or London,GB)"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setError("");
                    }}
                    className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                  />
                  <Button type="submit" size="sm" disabled={isLoading}>
                    <Search className="w-4 h-4" />
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setShowSearch(false);
                      setSearchQuery("");
                      setError("");
                    }}
                  >
                    Cancel
                  </Button>
                </form>
              )}
            </div>
            
            {error && (
              <div className="text-red-300 text-sm bg-red-500/20 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div className="flex-1">
            <div className="text-white text-6xl font-bold mb-2">
              {currentTime ? formatTime(currentTime) : '--:--'}
            </div>
            <div className="text-white/80 text-lg mb-6">
              {currentTime ? formatDate(currentTime) : 'Loading...'}
            </div>

            {isLoading ? (
              <div className="flex items-center gap-2 text-white/70">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Loading weather data...
              </div>
            ) : weatherData ? (
              <div className="space-y-1">
                <div className="text-white/70 text-sm">Current Weather</div>
                <div className="text-white text-2xl font-semibold capitalize">
                  {weatherData.description}
                </div>
                <div className="text-white text-4xl font-bold mb-2">
                  {weatherData.temperature}°C
                </div>
                <div className="text-white/70 text-sm">
                  Wind: {weatherData.windSpeed} km/h • Humidity: {weatherData.humidity}%
                  {weatherData.precipitation > 0 && ` • Precipitation: ${weatherData.precipitation}mm`}
                </div>
              </div>
            ) : (
              <div className="text-white/70">Data not available</div>
            )}
          </div>

          <div className="relative">
            {weatherData && !isLoading && (
              <img 
                src={getWeatherIcon(weatherData.icon)} 
                alt={weatherData.condition}
                className="w-32 h-32"
                onError={(e) => {
                  // Fallback if image fails to load
                  (e.target as HTMLImageElement).src = '/partly-cloudy-weather-icon-with-sun-and-clouds.jpg';
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}