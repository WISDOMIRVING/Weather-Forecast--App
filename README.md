# 🌦️ Auracast Weather App

Auracast is a beautifully designed, high-performance **Weather Forecast App** built with React Native and Expo. It delivers real-time weather updates, multi-day forecasts, and a seamless user experience powered by smooth animations and a premium glassmorphism design system.

---

## 📱 Screenshots & Demo
*(Please replace these placeholders with actual screenshots or GIFs of your app running)*

| Dashboard (Day) | Search Functionality | Offline Mode |
| :---: | :---: | :---: |
| ![Dashboard Placeholder](https://via.placeholder.com/250x500.png?text=Dashboard) | ![Search Placeholder](https://via.placeholder.com/250x500.png?text=Search+City) | ![Offline Placeholder](https://via.placeholder.com/250x500.png?text=Offline+Mode) |

---

## ✨ Features & Functionality

- **Current Weather Display**: Real-time temperature, "feels like" temperature, wind speed, humidity, precipitation, and dynamic weather condition icons.
- **Location-Based Weather**: One-tap access to fetch weather data for the user's current GPS location.
- **Global Search**: Search for any city worldwide with real-time geocoding autocomplete.
- **Hourly Forecast**: 24-hour horizontal scrolling timeline.
- **Multi-Day Forecast**: 5-day advanced forecast showing expected highs, lows, and conditions.
- **Robust Offline Caching**: Automatically saves the most recent weather data. If the user loses internet connection, the app switches to offline mode, displays a warning badge, and serves the cached data.
- **Graceful Error Handling**: Custom UI states for network failures, denied location permissions, and invalid searches, complete with "Try Again" retry buttons.

---

## 🔌 APIs Used

The app relies on highly accurate, public APIs requiring no authentication keys:

1. **[Open-Meteo API](https://open-meteo.com/)**: Used for fetching precise, hyper-local current weather conditions, hourly forecasts, and daily trends.
2. **[Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)**: Used to power the global city search functionality.
3. **[OpenStreetMap Nominatim API](https://nominatim.org/)**: Used for reverse-geocoding (converting the user's raw GPS coordinates into a readable city name).

---

## 🎬 Animation Highlights

Animations are a core part of the Auracast experience, making the app feel responsive and alive. All animations were custom-built using React Native's native `Animated` API to ensure 60fps performance without relying on heavy third-party native modules.

1. **Screen Transitions**: When weather data finishes loading, the entire dashboard gracefully fades in (`opacity: 0 -> 1`) while sliding up (`translateY: 20 -> 0`) into position.
2. **Staggered List Entrances**: The forecast lists (both hourly and daily) utilize `Animated.stagger`. Instead of appearing instantly, each day/hour card sequentially scales up and slides into view one after another with a 50ms delay, creating a beautiful cascading effect.
3. **Dynamic UI Components**: The "Offline" warning badge uses a physics-based spring animation (`Animated.spring`) to bounce into view when the connection is lost, catching the user's attention organically.

---

## 🛠️ Libraries, Dependencies & Architecture

### Architecture
The app follows a modular, component-based architecture:
- **`App.js`**: The main orchestration layer managing state (loading, error, weather data, search) and rendering the UI layout.
- **`src/api.js`**: The dedicated service layer handling all external API calls and `AsyncStorage` caching logic.
- **`src/components/`**: Reusable presentational UI components (`GlassPanel`, `WeatherIcon`).

### Key Dependencies
- **`react-native` & `expo`**: The core mobile framework.
- **`@react-native-async-storage/async-storage`**: Used for persistent local data caching.
- **`@react-native-community/netinfo`**: Used to actively monitor network connectivity for the offline fallback system.
- **`expo-location`**: Accesses device GPS coordinates safely.
- **`expo-linear-gradient`**: Powers the premium gradient background.
- **`lucide-react-native`**: A clean, modern SVG icon set used for weather conditions and UI elements.
- **`date-fns`**: A lightweight library for formatting complex dates and times accurately.

---

## 🚀 How to Run Locally

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo server:
   ```bash
   npx expo start -c
   ```
4. Scan the QR code using the **Expo Go** app on your physical device.
