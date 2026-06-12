import type { NextApiRequest, NextApiResponse } from 'next';

type WeatherResponse = {
  city: string;
  latitude: number;
  longitude: number;
  temperature: number;
  windspeed: number;
  weathercode: number;
  fetchedAt: string;
};

type ErrorResponse = {
  error: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<WeatherResponse | ErrorResponse>
): Promise<void> {
  const city = String(req.query.city ?? 'Bengaluru').trim();

  if (!city) {
    res.status(400).json({ error: 'City is required.' });
    return;
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      res.status(502).json({ error: 'Failed to fetch city coordinates.' });
      return;
    }

    const geoData = (await geoResponse.json()) as {
      results?: Array<{ latitude: number; longitude: number; name: string }>;
    };

    const location = geoData.results?.[0];
    if (!location) {
      res.status(404).json({ error: 'City not found.' });
      return;
    }

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,wind_speed_10m,weather_code`;
    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      res.status(502).json({ error: 'Failed to fetch weather data.' });
      return;
    }

    const weatherData = (await weatherResponse.json()) as {
      current?: {
        temperature_2m: number;
        wind_speed_10m: number;
        weather_code: number;
      };
    };

    if (!weatherData.current) {
      res.status(502).json({ error: 'Weather data unavailable.' });
      return;
    }

    res.status(200).json({
      city: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      temperature: weatherData.current.temperature_2m,
      windspeed: weatherData.current.wind_speed_10m,
      weathercode: weatherData.current.weather_code,
      fetchedAt: new Date().toISOString(),
    });
  } catch (_error) {
    res.status(500).json({ error: 'Unexpected server error.' });
  }
}
