import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WEATHER_CACHE_KEY = 'weather_cache_data';

export const getWeatherIcon = (code, isDay = 1) => {
  const codes = {
    0: isDay ? 'Clear_Day' : 'Clear_Night',
    1: isDay ? 'Mostly_Clear_Day' : 'Mostly_Clear_Night',
    2: isDay ? 'Partly_Cloudy_Day' : 'Partly_Cloudy_Night',
    3: 'Cloudy',
    45: 'Fog',
    48: 'Fog',
    51: 'Drizzle',
    53: 'Drizzle',
    55: 'Drizzle',
    56: 'Freezing_Drizzle',
    57: 'Freezing_Drizzle',
    61: 'Rain',
    63: 'Rain',
    65: 'Heavy_Rain',
    66: 'Freezing_Rain',
    67: 'Freezing_Rain',
    71: 'Snow',
    73: 'Snow',
    75: 'Heavy_Snow',
    77: 'Snow',
    80: 'Rain_Showers',
    81: 'Rain_Showers',
    82: 'Heavy_Rain',
    85: 'Snow_Showers',
    86: 'Snow_Showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm',
    99: 'Thunderstorm'
  };
  return codes[code] || 'Clear_Day';
};

export const getWeatherDescription = (code) => {
  const codes = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Freezing drizzle',
    57: 'Freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Freezing rain',
    67: 'Freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Heavy thunderstorm'
  };
  return codes[code] || 'Unknown';
};

export const fetchWeather = async (lat, lon) => {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;
  
  try {
    const response = await axios.get(url);
    // Cache the successful response
    await AsyncStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    // If network fails, try to return cached data
    const cached = await AsyncStorage.getItem(WEATHER_CACHE_KEY);
    if (cached) return JSON.parse(cached);
    throw error;
  }
};

export const searchCity = async (query) => {
  if (!query) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=50&language=en&format=json`;
  const response = await axios.get(url);
  return response.data.results || [];
};

export const getCityNameFromCoords = async (lat, lon) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const response = await axios.get(url, { headers: { 'User-Agent': 'WeatherApp/1.0' } });
    const address = response.data.address;
    return address.city || address.town || address.village || address.county || 'Unknown Location';
  } catch (error) {
    return "Your Location";
  }
};
