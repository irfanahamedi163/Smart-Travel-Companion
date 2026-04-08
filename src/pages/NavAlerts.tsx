import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Sun, Cloud, CloudRain, AlertTriangle, Info, CheckCircle, Bell, Loader } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { travelAlerts } from "@/data/mockData";
import { apiWeather, type WeatherData } from "@/lib/api";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const weatherIcons: Record<string, React.ReactNode> = {
  Sun: <Sun className="h-8 w-8 text-accent" />,
  Cloud: <Cloud className="h-8 w-8 text-muted-foreground" />,
  CloudRain: <CloudRain className="h-8 w-8 text-primary" />,
};

const alertIcons: Record<string, React.ReactNode> = {
  info: <Info className="h-5 w-5 text-primary" />,
  warning: <AlertTriangle className="h-5 w-5 text-accent" />,
  alert: <Bell className="h-5 w-5 text-destructive" />,
  success: <CheckCircle className="h-5 w-5 text-secondary" />,
};

// Popular destination coordinates
const destinations = [
  { city: "Bali", latitude: -8.6705, longitude: 115.2126 },
  { city: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
  { city: "Santorini", latitude: 36.3932, longitude: 25.4615 },
  { city: "Paris", latitude: 48.8566, longitude: 2.3522 },
];

const NavAlerts = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Fetch live weather data
  useEffect(() => {
    const fetchWeather = async () => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const weather = await Promise.all(
          destinations.map((d) => apiWeather.getWeather(d.city, d.latitude, d.longitude))
        );
        setWeatherData(weather);
      } catch (err) {
        console.error("Weather fetch error:", err);
        setWeatherError("Failed to load live weather data");
      } finally {
        setWeatherLoading(false);
      }
    };

    fetchWeather();
    // Refresh weather every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (mapRef.current && !mapInstance.current) {
      // Initialize map centered on a travel hotspot (Paris)
      mapInstance.current = L.map(mapRef.current).setView([48.8566, 2.3522], 12);

      // Add OpenStreetMap tiles
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapInstance.current);

      // Add sample markers for travel locations
      const locations = [
        { lat: 48.8566, lng: 2.3522, title: "Paris, France", type: "primary" },
        { lat: 48.9626, lng: 2.3883, title: "Example Route", type: "secondary" },
      ];

      locations.forEach((loc) => {
        const marker = L.circleMarker([loc.lat, loc.lng], {
          radius: loc.type === "primary" ? 8 : 6,
          fillColor: loc.type === "primary" ? "#0066cc" : "#999",
          color: "#fff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        }).addTo(mapInstance.current!);

        marker.bindPopup(`<b>${loc.title}</b>`);
      });
    }

    return () => {
      // Cleanup
    };
  }, []);

  return (
    <div className="container py-8 space-y-8">
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-3xl font-bold mb-2">Navigation & Alerts</h1>
      <p className="text-muted-foreground">Stay updated on weather and travel alerts</p>
    </motion.div>

    {/* Map Placeholder */}
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div
          ref={mapRef}
          className="h-64 md:h-96 w-full bg-gradient-to-br from-primary/10 to-secondary/10 rounded-md relative z-0"
        ></div>
      </CardContent>
    </Card>

    {/* Weather */}
    <div>
      <h2 className="text-xl font-semibold mb-4">Live Weather Forecast</h2>
      {weatherLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader className="h-6 w-6 animate-spin text-primary mr-2" />
          <p className="text-muted-foreground">Loading live weather data...</p>
        </div>
      ) : weatherError ? (
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="p-4">
            <p className="text-sm text-destructive">{weatherError}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {weatherData.map((w, i) => (
            <motion.div key={w.city} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-5 text-center space-y-2">
                  {weatherIcons[w.icon]}
                  <p className="text-2xl font-bold">{w.temp}°C</p>
                  <p className="font-medium flex items-center justify-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {w.city}
                  </p>
                  <p className="text-sm text-muted-foreground">{w.condition}</p>
                  <div className="pt-2 border-t border-border text-xs text-muted-foreground space-y-1">
                    <p>Feels like {w.feelsLike}°C</p>
                    <p>💧 {w.humidity}% • 💨 {w.windSpeed} km/h</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>

    {/* Alerts */}
    <div>
      <h2 className="text-xl font-semibold mb-4">Travel Alerts</h2>
      <div className="space-y-3">
        {travelAlerts.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
            <Card>
              <CardContent className="p-4 flex items-start gap-4">
                <div className="mt-0.5">{alertIcons[a.type]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{a.title}</p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{a.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{a.message}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
    </div>
  );
};

export default NavAlerts;
