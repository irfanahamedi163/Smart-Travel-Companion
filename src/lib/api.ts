const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function getToken(): string | null {
  return window.localStorage.getItem("authToken");
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed: ${res.status}`);
  }
  return data as T;
}

export const apiAuth = {
  login: (email: string, password: string) =>
    api<{ user: { id: string; email: string; role: string; name?: string }; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string, role: string, name?: string) =>
    api<{ user: { id: string; email: string; role: string; name?: string }; token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, role, name }),
    }),
  google: (email: string, name?: string) =>
    api<{ user: { id: string; email: string; role: string; name?: string }; token: string }>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ email, name }),
    }),
  me: () => api<{ id: string; email: string; role: string; name?: string }>("/api/auth/me"),
};

export const apiPackages = {
  list: () => api<Array<Record<string, unknown>>>("/api/packages"),
  create: (pkg: Record<string, unknown>) =>
    api<Record<string, unknown>>("/api/packages", { method: "POST", body: JSON.stringify(pkg) }),
  delete: (packageId: string) =>
    api<{ success: boolean; id: string }>(`/api/packages/${packageId}`, {
      method: "DELETE",
    }),
};

export const apiBookings = {
  list: () =>
    api<
      Array<{
        id: string;
        packageId: string;
        packageSnapshot: Record<string, unknown>;
        organiser: Record<string, unknown>;
        bookedAt: string;
      }>
    >("/api/bookings"),
  create: (booking: Record<string, unknown>) =>
    api<{ id: string; packageId: string; bookedAt: string }>("/api/bookings", {
      method: "POST",
      body: JSON.stringify(booking),
    }),
  delete: (bookingId: string) =>
    api<{ success: boolean }>(`/api/bookings/${bookingId}`, {
      method: "DELETE",
    }),
};

export const apiCompanions = {
  list: () => api<Array<Record<string, unknown>>>("/api/companions"),
  create: (companionPkg: Record<string, unknown>) =>
    api<Record<string, unknown>>("/api/companions", { method: "POST", body: JSON.stringify(companionPkg) }),
  delete: (companionId: string) =>
    api<{ success: boolean; id: string }>(`/api/companions/${companionId}`, {
      method: "DELETE",
    }),
  book: (companionId: string, seatsBooked: number = 1) =>
    api<{ success: boolean; booking: Record<string, unknown>; message: string }>(`/api/companions/${companionId}/book`, {
      method: "POST",
      body: JSON.stringify({ seatsBooked }),
    }),
  getBookings: (companionId: string) =>
    api<Array<Record<string, unknown>>>(`/api/companions/${companionId}/bookings`),
};

export interface WeatherData {
  city: string;
  latitude: number;
  longitude: number;
  temp: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

// Fetch live weather using Open-Meteo API (free, no auth required)
export const apiWeather = {
  getWeather: async (city: string, latitude: number, longitude: number): Promise<WeatherData> => {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=celsius`
    );

    if (!res.ok) throw new Error("Failed to fetch weather");

    interface WeatherApiResponse {
      current: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        weather_code: number;
        wind_speed_10m: number;
      };
    }

    const data = (await res.json()) as WeatherApiResponse;
    const current = data.current;

    // Map WMO weather codes to weather conditions and icons
    const weatherMap: Record<number, { condition: string; icon: string }> = {
      0: { condition: "Clear", icon: "Sun" },
      1: { condition: "Mostly Clear", icon: "Sun" },
      2: { condition: "Partly Cloudy", icon: "Cloud" },
      3: { condition: "Overcast", icon: "Cloud" },
      45: { condition: "Foggy", icon: "Cloud" },
      48: { condition: "Foggy", icon: "Cloud" },
      51: { condition: "Light Drizzle", icon: "CloudRain" },
      53: { condition: "Drizzle", icon: "CloudRain" },
      55: { condition: "Heavy Drizzle", icon: "CloudRain" },
      61: { condition: "Light Rain", icon: "CloudRain" },
      63: { condition: "Rain", icon: "CloudRain" },
      65: { condition: "Heavy Rain", icon: "CloudRain" },
      71: { condition: "Light Snow", icon: "Cloud" },
      73: { condition: "Snow", icon: "Cloud" },
      75: { condition: "Heavy Snow", icon: "Cloud" },
      95: { condition: "Thunderstorm", icon: "CloudRain" },
      99: { condition: "Severe Thunderstorm", icon: "CloudRain" },
    };

    const weather = weatherMap[current.weather_code] || { condition: "Unknown", icon: "Cloud" };

    return {
      city,
      latitude,
      longitude,
      temp: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      condition: weather.condition,
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m),
      icon: weather.icon,
    };
  },
};
