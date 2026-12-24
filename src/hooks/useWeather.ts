import { useState, useEffect } from 'react';

export interface WeatherNow {
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKph: number;
  /** WMO weather code */
  code: number;
  isDay: boolean;
}

export interface WeatherDay {
  date: string;
  maxC: number;
  minC: number;
  code: number;
}

export interface WeatherData {
  now: WeatherNow;
  /** Next 4 days (today excluded) */
  daily: WeatherDay[];
  place: string;
}

interface CachedWeather {
  data: WeatherData;
  fetchedAt: number;
}

const CACHE_KEY = 'live-dashboard-weather';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

/** WMO weather interpretation codes → label + emoji. */
export function describeWeather(code: number): { label: string; icon: string } {
  if (code === 0) return { label: 'Clear sky', icon: '☀️' };
  if (code <= 2) return { label: 'Partly cloudy', icon: '🌤️' };
  if (code === 3) return { label: 'Overcast', icon: '☁️' };
  if (code === 45 || code === 48) return { label: 'Fog', icon: '🌫️' };
  if (code <= 57) return { label: 'Drizzle', icon: '🌦️' };
  if (code <= 67) return { label: 'Rain', icon: '🌧️' };
  if (code <= 77) return { label: 'Snow', icon: '🌨️' };
  if (code <= 82) return { label: 'Rain showers', icon: '🌧️' };
  if (code === 85 || code === 86) return { label: 'Snow showers', icon: '🌨️' };
  if (code === 95) return { label: 'Thunderstorm', icon: '⛈️' };
  return { label: 'Storm', icon: '⛈️' };
}

/**
 * Current conditions + 4-day forecast from Open-Meteo (free, no API key).
 * Geolocation is used when the browser grants it; otherwise defaults to
 * Kuala Lumpur (the user's timezone is +08:00).
 */
export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(() => readCache());
  const [loading, setLoading] = useState(() => readCache() === null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (readCache()) return;

    let cancelled = false;
    const load = async () => {
      let lat = 3.139, lon = 101.6869, place = 'Kuala Lumpur';
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          if (!navigator.geolocation) reject(new Error('no geolocation'));
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
        place = 'My location';
      } catch {
        // Keep the KL default
      }
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,is_day,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Open-Meteo responded with ${res.status}`);
      const json = await res.json();
      if (cancelled) return;
      const parsed: WeatherData = {
        now: {
          tempC: json.current.temperature_2m,
          feelsLikeC: json.current.apparent_temperature,
          humidity: json.current.relative_humidity_2m,
          windKph: json.current.wind_speed_10m,
          code: json.current.weather_code,
          isDay: json.current.is_day === 1,
        },
        daily: json.daily.time.slice(1).map((d: string, i: number) => ({
          date: d,
          maxC: json.daily.temperature_2m_max[i + 1],
          minC: json.daily.temperature_2m_min[i + 1],
          code: json.daily.weather_code[i + 1],
        })),
        place,
      };
      writeCache(parsed);
      setData(parsed);
      setLoading(false);
    };

    load().catch(() => {
      if (cancelled) return;
      setError(true);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error };
}

function readCache(): WeatherData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached: CachedWeather = JSON.parse(raw);
    if (!cached?.data || Date.now() - cached.fetchedAt > CACHE_TTL_MS) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function writeCache(data: WeatherData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, fetchedAt: Date.now() } satisfies CachedWeather));
  } catch {
    // Ignore storage errors
  }
}
