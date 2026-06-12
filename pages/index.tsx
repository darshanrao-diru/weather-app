import Head from 'next/head';
import { FormEvent, useEffect, useState } from 'react';

type WeatherData = {
  city: string;
  latitude: number;
  longitude: number;
  temperature: number;
  windspeed: number;
  weathercode: number;
  fetchedAt: string;
};

const weatherLabels: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mostly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  61: 'Rain',
  71: 'Snow',
  95: 'Thunderstorm',
};

export default function Home() {
  const [city, setCity] = useState('Bengaluru');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = async (targetCity: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/weather?city=${encodeURIComponent(targetCity)}`);
      const data = (await response.json()) as WeatherData | { error: string };

      if (!response.ok) {
        setError((data as { error?: string }).error ?? 'Failed to fetch weather.');
        setWeather(null);
        return;
      }

      setWeather(data as WeatherData);
    } catch {
      setError('Could not connect to weather service.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchWeather(city);
  }, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void fetchWeather(city);
  };

  return (
    <>
      <Head>
        <title>Weather App</title>
      </Head>
      <main className="mx-auto min-h-screen max-w-3xl p-6">
        <h1 className="text-3xl font-bold">Weather App</h1>
        <p className="mt-2 text-slate-300">Search any city and get live weather highlights.</p>

        <form onSubmit={onSubmit} className="mt-6 flex gap-3">
          <input
            className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-4 py-2"
            placeholder="Enter city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />
          <button className="rounded-md bg-cyan-500 px-4 py-2 font-semibold text-slate-950" type="submit">
            Search
          </button>
        </form>

        {loading && <p className="mt-6 text-slate-400">Loading...</p>}
        {error && <p className="mt-6 text-rose-400">{error}</p>}

        {weather && !loading && !error && (
          <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-2xl font-semibold">{weather.city}</h2>
            <p className="mt-2 text-slate-300">{weatherLabels[weather.weathercode] ?? 'Weather update available'}</p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-800 p-3">
                <p className="text-sm text-slate-400">Temperature</p>
                <p className="text-xl font-bold">{weather.temperature} C</p>
              </div>
              <div className="rounded-lg bg-slate-800 p-3">
                <p className="text-sm text-slate-400">Wind Speed</p>
                <p className="text-xl font-bold">{weather.windspeed} km/h</p>
              </div>
              <div className="rounded-lg bg-slate-800 p-3">
                <p className="text-sm text-slate-400">Coordinates</p>
                <p className="text-xl font-bold">
                  {weather.latitude.toFixed(2)}, {weather.longitude.toFixed(2)}
                </p>
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
