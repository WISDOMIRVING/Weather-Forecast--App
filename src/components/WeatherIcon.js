import React from 'react';
import { 
  Sun, Moon, CloudSun, CloudMoon, Cloud, 
  CloudFog, CloudRain, CloudDrizzle, CloudLightning, 
  CloudSnow, Snowflake
} from 'lucide-react-native';

export const WeatherIcon = ({ codeName, size = 24, color = "#fff" }) => {
  switch (codeName) {
    case 'Clear_Day': return <Sun size={size} color={color} />;
    case 'Clear_Night': return <Moon size={size} color={color} />;
    case 'Mostly_Clear_Day': return <CloudSun size={size} color={color} />;
    case 'Mostly_Clear_Night': return <CloudMoon size={size} color={color} />;
    case 'Partly_Cloudy_Day': return <CloudSun size={size} color={color} />;
    case 'Partly_Cloudy_Night': return <CloudMoon size={size} color={color} />;
    case 'Cloudy': return <Cloud size={size} color={color} />;
    case 'Fog': return <CloudFog size={size} color={color} />;
    case 'Drizzle': return <CloudDrizzle size={size} color={color} />;
    case 'Freezing_Drizzle': return <CloudSnow size={size} color={color} />;
    case 'Rain': return <CloudRain size={size} color={color} />;
    case 'Heavy_Rain': return <CloudRain size={size} color={color} />;
    case 'Freezing_Rain': return <CloudSnow size={size} color={color} />;
    case 'Snow': return <CloudSnow size={size} color={color} />;
    case 'Heavy_Snow': return <Snowflake size={size} color={color} />;
    case 'Rain_Showers': return <CloudRain size={size} color={color} />;
    case 'Snow_Showers': return <CloudSnow size={size} color={color} />;
    case 'Thunderstorm': return <CloudLightning size={size} color={color} />;
    default: return <Cloud size={size} color={color} />;
  }
};
