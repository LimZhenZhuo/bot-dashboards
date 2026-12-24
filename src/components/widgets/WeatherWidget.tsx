import { CloudSun, RefreshCw } from 'lucide-react';
import { useWeather, describeWeather } from '../../hooks/useWeather';

/** Current weather + 4-day forecast (Open-Meteo, no API key). */
export function WeatherWidget() {
  const { data, loading, error } = useWeather();

  return (
    <section className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5" aria-labelledby="weather-heading">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 id="weather-heading" className="panel-title flex items-center gap-2 text-sm font-semibold text-foreground">
          <CloudSun className="h-4 w-4 text-primary" aria-hidden="true" />
          [ WEATHER ]
        </h3>
        {data && <span className="font-terminal text-xs text-muted-foreground">{data.place}</span>}
      </header>

      {loading && <p className="text-sm text-muted-foreground" role="status">Loading weather…</p>}
      {error && (
        <p className="text-sm text-muted-foreground">
          Weather unavailable.{' '}
          <button onClick={() => window.location.reload()} className="inline-flex items-center gap-1 text-primary hover:underline">
            <RefreshCw className="h-3 w-3" aria-hidden="true" /> Retry
          </button>
        </p>
      )}
      {data && (
        <>
          <div className="flex items-center gap-4">
            <span className="text-4xl" role="img" aria-label={describeWeather(data.now.code).label}>
              {describeWeather(data.now.code).icon}
            </span>
            <div className="min-w-0">
              <p className="text-3xl font-bold tabular-nums text-foreground">{Math.round(data.now.tempC)}°C</p>
              <p className="text-sm text-muted-foreground">
                {describeWeather(data.now.code).label} · feels {Math.round(data.now.feelsLikeC)}°
              </p>
            </div>
          </div>
          <p className="font-terminal mt-2 text-xs text-muted-foreground">
            HUM {data.now.humidity}% · WIND {Math.round(data.now.windKph)} km/h
          </p>
          <ul className="mt-3 grid grid-cols-4 gap-2">
            {data.daily.map(day => (
              <li key={day.date} className="rounded-lg border border-border/50 bg-background/50 p-2 text-center">
                <p className="text-[11px] text-muted-foreground">
                  {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
                </p>
                <p className="text-base" role="img" aria-label={describeWeather(day.code).label}>
                  {describeWeather(day.code).icon}
                </p>
                <p className="text-[11px] tabular-nums text-foreground">
                  {Math.round(day.maxC)}° <span className="text-muted-foreground">{Math.round(day.minC)}°</span>
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
