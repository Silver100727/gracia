import { useState, useEffect, useCallback } from "react";

// Define the venue's GPS boundaries (approximate area for Gracia)
// These can be updated with real coordinates once known
const VENUE_BOUNDS = {
  // Southwest corner (bottom-left of map)
  sw: { lat: 25.0350, lng: 55.1500 },
  // Northeast corner (top-right of map)
  ne: { lat: 25.0400, lng: 55.1570 },
};

// Calculate distance between two GPS points in meters (Haversine formula)
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

// Format distance for display
export function formatDistance(meters) {
  if (meters < 50) return "nearby";
  if (meters < 1000) return `${Math.round(meters)}m away`;
  return `${(meters / 1000).toFixed(1)}km away`;
}

// Estimate walking time (average 1.4 m/s or ~5 km/h)
export function estimateWalkTime(meters) {
  const minutes = Math.ceil(meters / 84); // 84m per minute
  if (minutes < 1) return "< 1 min walk";
  if (minutes === 1) return "1 min walk";
  return `${minutes} min walk`;
}

// Convert GPS coordinates to map percentage coordinates
export function gpsToMapCoords(lat, lng) {
  const latRange = VENUE_BOUNDS.ne.lat - VENUE_BOUNDS.sw.lat;
  const lngRange = VENUE_BOUNDS.ne.lng - VENUE_BOUNDS.sw.lng;

  // X is based on longitude (left to right)
  const x = ((lng - VENUE_BOUNDS.sw.lng) / lngRange) * 100;
  // Y is based on latitude (top to bottom, so we invert)
  const y = 100 - ((lat - VENUE_BOUNDS.sw.lat) / latRange) * 100;

  return { x, y };
}

// Convert map percentage to approximate GPS (for zones without real GPS)
export function mapCoordsToGps(mapX, mapY) {
  const latRange = VENUE_BOUNDS.ne.lat - VENUE_BOUNDS.sw.lat;
  const lngRange = VENUE_BOUNDS.ne.lng - VENUE_BOUNDS.sw.lng;

  const lng = VENUE_BOUNDS.sw.lng + (mapX / 100) * lngRange;
  const lat = VENUE_BOUNDS.sw.lat + ((100 - mapY) / 100) * latRange;

  return { lat, lng };
}

// Check if coordinates are within venue bounds
export function isWithinVenue(lat, lng) {
  return (
    lat >= VENUE_BOUNDS.sw.lat &&
    lat <= VENUE_BOUNDS.ne.lat &&
    lng >= VENUE_BOUNDS.sw.lng &&
    lng <= VENUE_BOUNDS.ne.lng
  );
}

export default function useGeolocation(options = {}) {
  const [state, setState] = useState({
    loading: true,
    error: null,
    position: null,
    mapPosition: null,
    isWithinVenue: false,
    accuracy: null,
    timestamp: null,
  });

  const [watching, setWatching] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [demoPosition, setDemoPosition] = useState(null);

  // Enable demo mode with a specific map position
  const enableDemoMode = useCallback((mapX = 50, mapY = 90) => {
    const gps = mapCoordsToGps(mapX, mapY);
    setDemoMode(true);
    setDemoPosition({ mapX, mapY, ...gps });
    setState({
      loading: false,
      error: null,
      position: { lat: gps.lat, lng: gps.lng },
      mapPosition: { x: mapX, y: mapY },
      isWithinVenue: true,
      accuracy: 5,
      timestamp: Date.now(),
    });
  }, []);

  const disableDemoMode = useCallback(() => {
    setDemoMode(false);
    setDemoPosition(null);
    setState((prev) => ({ ...prev, loading: true }));
  }, []);

  // Move demo position (for testing)
  const moveDemoPosition = useCallback((mapX, mapY) => {
    if (!demoMode) return;
    const gps = mapCoordsToGps(mapX, mapY);
    setDemoPosition({ mapX, mapY, ...gps });
    setState({
      loading: false,
      error: null,
      position: { lat: gps.lat, lng: gps.lng },
      mapPosition: { x: mapX, y: mapY },
      isWithinVenue: true,
      accuracy: 5,
      timestamp: Date.now(),
    });
  }, [demoMode]);

  // Calculate distance to a zone
  const getDistanceToZone = useCallback((zone) => {
    if (!state.position) return null;

    // Get zone GPS (either from zone data or convert from map coords)
    const zoneGps = zone.latitude && zone.longitude
      ? { lat: zone.latitude, lng: zone.longitude }
      : mapCoordsToGps(zone.map_x || 50, zone.map_y || 50);

    const distance = calculateDistance(
      state.position.lat,
      state.position.lng,
      zoneGps.lat,
      zoneGps.lng
    );

    return {
      meters: distance,
      formatted: formatDistance(distance),
      walkTime: estimateWalkTime(distance),
    };
  }, [state.position]);

  useEffect(() => {
    if (demoMode) return;

    if (!navigator.geolocation) {
      setState({
        loading: false,
        error: "Geolocation is not supported by your browser",
        position: null,
        mapPosition: null,
        isWithinVenue: false,
        accuracy: null,
        timestamp: null,
      });
      return;
    }

    const handleSuccess = (position) => {
      const { latitude: lat, longitude: lng, accuracy } = position.coords;
      const mapCoords = gpsToMapCoords(lat, lng);
      const withinVenue = isWithinVenue(lat, lng);

      setState({
        loading: false,
        error: null,
        position: { lat, lng },
        mapPosition: withinVenue ? mapCoords : null,
        isWithinVenue: withinVenue,
        accuracy,
        timestamp: position.timestamp,
      });
    };

    const handleError = (error) => {
      let errorMessage = "Unable to get your location";
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage = "Location permission denied";
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage = "Location information unavailable";
          break;
        case error.TIMEOUT:
          errorMessage = "Location request timed out";
          break;
      }
      setState({
        loading: false,
        error: errorMessage,
        position: null,
        mapPosition: null,
        isWithinVenue: false,
        accuracy: null,
        timestamp: null,
      });
    };

    const geoOptions = {
      enableHighAccuracy: options.highAccuracy !== false,
      timeout: options.timeout || 10000,
      maximumAge: options.maximumAge || 30000,
    };

    // Get initial position
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, geoOptions);

    // Watch for position changes if requested
    let watchId;
    if (options.watch !== false) {
      watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, geoOptions);
      setWatching(true);
    }

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
        setWatching(false);
      }
    };
  }, [demoMode, options.highAccuracy, options.timeout, options.maximumAge, options.watch]);

  return {
    ...state,
    watching,
    demoMode,
    enableDemoMode,
    disableDemoMode,
    moveDemoPosition,
    getDistanceToZone,
    venueBounds: VENUE_BOUNDS,
  };
}
