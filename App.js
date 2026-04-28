import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  StyleSheet, Text, View, TextInput, ScrollView, 
  TouchableOpacity, ActivityIndicator, Dimensions,
  Platform, KeyboardAvoidingView, Animated, Keyboard
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { 
  Search, MapPin, Cloud, Wind, 
  Droplets, Umbrella, Eye, Clock, Calendar, WifiOff
} from 'lucide-react-native';
import { format } from 'date-fns';

import NetInfo from '@react-native-community/netinfo';
import { 
  fetchWeather, searchCity, getCityNameFromCoords, 
  getWeatherIcon, getWeatherDescription 
} from './src/api';
import { WeatherIcon } from './src/components/WeatherIcon';
import { GlassPanel } from './src/components/GlassPanel';

const { width } = Dimensions.get('window');

export default function App() {
  return (
    <SafeAreaProvider>
      <MainContent />
    </SafeAreaProvider>
  );
}

function MainContent() {
  const [weatherData, setWeatherData] = useState(null);
  const [locationName, setLocationName] = useState('London');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [lastCoords, setLastCoords] = useState({ lat: 51.5085, lon: -0.1257 });

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const offlineBadgeAnim = useRef(new Animated.Value(0)).current;
  const listAnims = useRef([...Array(30)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(!state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isOffline) {
      Animated.spring(offlineBadgeAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 5,
      }).start();
    } else {
      Animated.timing(offlineBadgeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isOffline, offlineBadgeAnim]);

  const triggerEntranceAnimation = useCallback(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(20);
    listAnims.forEach(anim => anim.setValue(0));

    const mainEntrance = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      })
    ]);

    const staggeredLists = Animated.stagger(50, 
      listAnims.map(anim => 
        Animated.spring(anim, {
          toValue: 1,
          friction: 8,
          tension: 50,
          useNativeDriver: true,
        })
      )
    );

    Animated.sequence([mainEntrance, staggeredLists]).start();
  }, [fadeAnim, slideAnim, listAnims]);

  const loadWeatherData = useCallback(async (lat, lon, name) => {
    setLoading(true);
    setError(null);
    setLastCoords({ lat, lon });
    try {
      const data = await fetchWeather(lat, lon);
      setWeatherData(data);
      if (name) setLocationName(name);
      setSearchResults([]);
      setSearchQuery('');
      setIsSearching(false);
      triggerEntranceAnimation();
    } catch (err) {
      setError(isOffline ? 'No internet connection. Showing cached data.' : 'Failed to fetch weather. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, [isOffline, triggerEntranceAnimation]);

  const handleGetCurrentLocation = async () => {
    setLoading(true);
    setError(null);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied. Please search for a city manually.');
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      const name = await getCityNameFromCoords(latitude, longitude);
      loadWeatherData(latitude, longitude, name);
    } catch (err) {
      setError('Could not determine your location.');
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeatherData(51.5085, -0.1257, 'London');
  }, []); // Only on mount

  const handleSearch = async (text) => {
    setSearchQuery(text);
    if (text.length > 0) {
      setIsSearching(true);
      try {
        const results = await searchCity(text);
        setSearchResults(results);
      } catch (e) {
        setSearchResults([]);
      }
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  const selectCity = (city) => {
    Keyboard.dismiss();
    loadWeatherData(city.latitude, city.longitude, city.name);
  };

  const retry = () => {
    loadWeatherData(lastCoords.lat, lastCoords.lon, locationName);
  };

  const ErrorState = () => (
    <View style={styles.centerContainer}>
      <WifiOff size={48} color="#f43f5e" />
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={retry}>
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  const LoadingState = () => (
    <View style={styles.centerContainer}>
      <ActivityIndicator size="large" color="#6366f1" />
      <Text style={styles.loadingText}>Fetching Weather...</Text>
    </View>
  );

  return (
    <LinearGradient colors={['#0f172a', '#1e1b4b']} style={styles.container}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Cloud size={32} color="#6366f1" />
                <Text style={styles.logoText}>Auracast</Text>
              </View>
              <Animated.View 
                style={[
                  styles.offlineBadge, 
                  { 
                    opacity: offlineBadgeAnim,
                    transform: [{ scale: offlineBadgeAnim }]
                  }
                ]}
              >
                <WifiOff size={14} color="#fff" />
                <Text style={styles.offlineText}>Offline</Text>
              </Animated.View>
            </View>
            
            <View style={styles.searchContainer}>
              <View style={styles.searchBar}>
                <Search size={20} color="#94a3b8" />
                <TextInput 
                  style={styles.searchInput}
                  placeholder="Search city..."
                  placeholderTextColor="#94a3b8"
                  value={searchQuery}
                  onChangeText={handleSearch}
                />
              </View>
              <TouchableOpacity 
                style={styles.locationButton}
                onPress={handleGetCurrentLocation}
              >
                <MapPin size={20} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Search Results Dropdown */}
            {isSearching && searchResults.length > 0 && (
              <GlassPanel style={styles.searchResults}>
                <ScrollView 
                  keyboardShouldPersistTaps="handled"
                  style={{ maxHeight: 250 }}
                >
                  {searchResults.map((item) => (
                    <TouchableOpacity 
                      key={item.id} 
                      style={styles.searchItem}
                      onPress={() => selectCity(item)}
                    >
                      <Text style={styles.searchItemCity}>{item.name}</Text>
                      <Text style={styles.searchItemCountry}>{item.country}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </GlassPanel>
            )}
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {loading && !weatherData ? (
              <LoadingState />
            ) : error && !weatherData ? (
              <ErrorState />
            ) : weatherData ? (
              <Animated.View 
                style={{ 
                  opacity: fadeAnim, 
                  transform: [{ translateY: slideAnim }] 
                }}
              >
                {/* Offline Warning */}
                {isOffline && (
                  <View style={styles.offlineBanner}>
                    <Text style={styles.offlineBannerText}>Viewing Cached Data</Text>
                  </View>
                )}

                {/* Current Weather Card */}
                <GlassPanel style={styles.currentCard}>
                  <Text style={styles.cityName}>{locationName}</Text>
                  <Text style={styles.dateTime}>
                    {format(new Date(weatherData.current.time), 'EEEE, MMM do')}
                  </Text>
                  
                  <View style={styles.mainWeather}>
                    <WeatherIcon 
                      codeName={getWeatherIcon(weatherData.current.weather_code, weatherData.current.is_day)} 
                      size={100} 
                    />
                    <Text style={styles.tempText}>
                      {Math.round(weatherData.current.temperature_2m)}°
                    </Text>
                  </View>
                  
                  <Text style={styles.weatherDesc}>
                    {getWeatherDescription(weatherData.current.weather_code)}
                  </Text>
                  
                  <View style={styles.detailsGrid}>
                    <DetailItem icon={<Wind size={20} color="#94a3b8" />} label="Wind" value={`${weatherData.current.wind_speed_10m}km/h`} />
                    <DetailItem icon={<Droplets size={20} color="#94a3b8" />} label="Humidity" value={`${weatherData.current.relative_humidity_2m}%`} />
                    <DetailItem icon={<Umbrella size={20} color="#94a3b8" />} label="Rain" value={`${weatherData.current.precipitation}mm`} />
                    <DetailItem icon={<Eye size={20} color="#94a3b8" />} label="Feels" value={`${Math.round(weatherData.current.apparent_temperature)}°`} />
                  </View>
                </GlassPanel>

                {/* Hourly Forecast */}
                <View style={styles.sectionHeader}>
                  <Clock size={20} color="#6366f1" />
                  <Text style={styles.sectionTitle}>Hourly Forecast</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hourlyList}>
                  {weatherData.hourly.time.slice(0, 24).map((time, i) => (
                    <Animated.View 
                      key={time}
                      style={{
                        opacity: listAnims[i],
                        transform: [{
                          scale: listAnims[i].interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.8, 1]
                          })
                        }]
                      }}
                    >
                      <GlassPanel style={styles.hourlyItem}>
                        <Text style={styles.hourlyTime}>{format(new Date(time), 'ha')}</Text>
                        <WeatherIcon 
                          codeName={getWeatherIcon(weatherData.hourly.weather_code[i])} 
                          size={24} 
                        />
                        <Text style={styles.hourlyTemp}>{Math.round(weatherData.hourly.temperature_2m[i])}°</Text>
                      </GlassPanel>
                    </Animated.View>
                  ))}
                </ScrollView>

                {/* Daily Forecast */}
                <View style={styles.sectionHeader}>
                  <Calendar size={20} color="#6366f1" />
                  <Text style={styles.sectionTitle}>5-Day Forecast</Text>
                </View>
                <View style={styles.dailyList}>
                  {weatherData.daily.time.slice(1, 6).map((time, i) => (
                    <Animated.View 
                      key={time}
                      style={{
                        opacity: listAnims[i + 24],
                        transform: [{
                          translateX: listAnims[i + 24].interpolate({
                            inputRange: [0, 1],
                            outputRange: [-20, 0]
                          })
                        }]
                      }}
                    >
                      <GlassPanel style={styles.dailyItem}>
                        <Text style={styles.dailyDay}>{format(new Date(time), 'EEEE')}</Text>
                        <WeatherIcon 
                          codeName={getWeatherIcon(weatherData.daily.weather_code[i+1])} 
                          size={24} 
                        />
                        <View style={styles.dailyTemps}>
                          <Text style={styles.tempMax}>{Math.round(weatherData.daily.temperature_2m_max[i+1])}°</Text>
                          <Text style={styles.tempMin}>{Math.round(weatherData.daily.temperature_2m_min[i+1])}°</Text>
                        </View>
                      </GlassPanel>
                    </Animated.View>
                  ))}
                </View>
              </Animated.View>
            ) : null}
            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <View style={styles.detailItem}>
      {icon}
      <Text style={styles.detailValue}>{value}</Text>
      <Text style={styles.detailLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    paddingVertical: 15,
    zIndex: 10,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  logoText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    marginLeft: 10,
    fontSize: 16,
  },
  locationButton: {
    width: 50,
    height: 50,
    backgroundColor: '#6366f1',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f43f5e',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginLeft: 15,
  },
  offlineText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  offlineBanner: {
    backgroundColor: 'rgba(244, 63, 94, 0.2)',
    padding: 10,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  offlineBannerText: {
    color: '#fb7185',
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  errorText: {
    color: '#94a3b8',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 30,
    paddingHorizontal: 40,
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 20,
  },
  retryButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  searchResults: {
    position: 'absolute',
    top: 130,
    left: 0,
    right: 0,
    zIndex: 20,
    padding: 10,
    maxHeight: 300,
  },
  searchItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  searchItemCity: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  searchItemCountry: {
    color: '#94a3b8',
    fontSize: 12,
  },
  currentCard: {
    padding: 25,
    alignItems: 'center',
    marginBottom: 25,
  },
  cityName: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  dateTime: {
    color: '#94a3b8',
    marginTop: 5,
  },
  mainWeather: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  tempText: {
    color: '#fff',
    fontSize: 80,
    fontWeight: 'bold',
    marginLeft: 20,
  },
  weatherDesc: {
    color: '#38bdf8',
    fontSize: 20,
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: 25,
  },
  detailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailValue: {
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 5,
  },
  detailLabel: {
    color: '#94a3b8',
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  hourlyList: {
    marginBottom: 25,
  },
  hourlyItem: {
    width: 90,
    padding: 15,
    alignItems: 'center',
    marginRight: 15,
  },
  hourlyTime: {
    color: '#94a3b8',
    marginBottom: 10,
  },
  hourlyTemp: {
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 10,
  },
  dailyList: {
    gap: 12,
  },
  dailyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  dailyDay: {
    color: '#fff',
    fontSize: 16,
    width: 100,
  },
  dailyTemps: {
    flexDirection: 'row',
    width: 80,
    justifyContent: 'flex-end',
  },
  tempMax: {
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 10,
  },
  tempMin: {
    color: '#94a3b8',
  }
});
