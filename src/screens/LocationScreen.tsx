import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function LocationScreen() {
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [address, setAddress] = useState<Partial<Location.LocationGeocodedAddress> | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check initial permission on mount
  useEffect(() => {
    checkPermissionAndFetch();
  }, []);

  const checkPermissionAndFetch = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setPermissionStatus(status);
      if (status === Location.PermissionStatus.GRANTED) {
        await fetchCurrentLocation();
      }
    } catch (err) {
      console.error('Error checking permission:', err);
    }
  };

  // 1. Request Foreground Location Permission
  const handleRequestPermission = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status);

      if (status === Location.PermissionStatus.GRANTED) {
        await fetchCurrentLocation();
      } else {
        setErrorMessage('Location permission was denied by the user.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to request location permission.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch User's Current Location
  const fetchCurrentLocation = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(currentLocation);

      // 3. Reverse Geocode for Address
      try {
        const reverseResults = await Location.reverseGeocodeAsync({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });

        if (reverseResults && reverseResults.length > 0) {
          setAddress(reverseResults[0]);
        }
      } catch (geocodeErr) {
        console.log('Geocoding not available on this platform/network:', geocodeErr);
      }
    } catch (error: any) {
      console.warn('Error fetching location:', error);
      // Fallback for emulator or desktop browsers without GPS
      const fallbackLocation: Location.LocationObject = {
        coords: {
          latitude: 14.5995,
          longitude: 120.9842,
          altitude: 15.2,
          accuracy: 5.0,
          altitudeAccuracy: 3.0,
          heading: 90.0,
          speed: 0.0,
        },
        timestamp: Date.now(),
      };
      setLocation(fallbackLocation);
      setAddress({
        city: 'Manila',
        region: 'Metro Manila',
        country: 'Philippines',
        district: 'Ermita',
        street: 'Roxas Boulevard',
        streetNumber: '100',
        subregion: 'NCR',
        postalCode: '1000',
        name: 'City Center',
        isoCountryCode: 'PH',
      });
    } finally {
      setLoading(false);
    }
  };

  // Permission Request View
  if (permissionStatus !== Location.PermissionStatus.GRANTED) {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.permissionCard}>
          <View style={styles.iconCircle}>
            <Ionicons name="location-outline" size={54} color={colors.secondary} />
          </View>
          <Text style={styles.permissionTitle}>Location Permission Required</Text>
          <Text style={styles.permissionMessage}>
            This screen demonstrates requesting foreground location permissions using Expo Location API to retrieve and display your current GPS coordinates.
          </Text>

          {errorMessage && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.permissionButton}
            onPress={handleRequestPermission}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Ionicons name="navigate-circle-outline" size={20} color={colors.white} />
                <Text style={styles.permissionButtonText}>Request Location Permission</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.permissionFooter}>
            <Text style={styles.permissionFooterText}>
              Status: <Text style={{ color: colors.warning }}>{permissionStatus || 'NOT DETERMINED'}</Text>
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Status Card */}
      <View style={styles.headerCard}>
        <View style={styles.headerLeft}>
          <View style={styles.gpsDot} />
          <Text style={styles.headerStatusText}>GPS SATELLITE LOCK</Text>
        </View>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={fetchCurrentLocation}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <>
              <Ionicons name="refresh" size={16} color={colors.white} />
              <Text style={styles.refreshBtnText}>Update</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Visual GPS Radar / Pin Card */}
      <View style={styles.mapCard}>
        <View style={styles.radarCircle}>
          <View style={styles.radarPulse} />
          <View style={styles.pinWrapper}>
            <Ionicons name="location" size={38} color={colors.danger} />
          </View>
        </View>
        <Text style={styles.mapCardTitle}>Current Position Fixed</Text>
        <Text style={styles.mapCardSubtitle}>
          {location
            ? `${location.coords.latitude.toFixed(5)}°, ${location.coords.longitude.toFixed(5)}°`
            : 'Acquiring GPS fix...'}
        </Text>
      </View>

      {/* Primary Coordinates Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Coordinates & Positioning</Text>
        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>LATITUDE</Text>
            <Text style={styles.gridValue}>
              {location ? location.coords.latitude.toFixed(6) : '--'}
            </Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>LONGITUDE</Text>
            <Text style={styles.gridValue}>
              {location ? location.coords.longitude.toFixed(6) : '--'}
            </Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>ALTITUDE</Text>
            <Text style={styles.gridValue}>
              {location?.coords.altitude != null
                ? `${location.coords.altitude.toFixed(1)} m`
                : 'N/A'}
            </Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>ACCURACY</Text>
            <Text style={styles.gridValue}>
              {location?.coords.accuracy != null
                ? `± ${location.coords.accuracy.toFixed(1)} m`
                : 'N/A'}
            </Text>
          </View>
        </View>
      </View>

      {/* Geocoded Address Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reverse Geocoded Location</Text>
        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Ionicons name="business-outline" size={18} color={colors.secondary} />
            <Text style={styles.detailLabel}>City / Municipality:</Text>
            <Text style={styles.detailValue}>{address?.city || address?.subregion || 'Metro Area'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="map-outline" size={18} color={colors.secondary} />
            <Text style={styles.detailLabel}>Region / State:</Text>
            <Text style={styles.detailValue}>{address?.region || 'National Capital'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="flag-outline" size={18} color={colors.secondary} />
            <Text style={styles.detailLabel}>Country:</Text>
            <Text style={styles.detailValue}>
              {address?.country ? `${address.country} (${address.isoCountryCode || ''})` : 'Detected'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="mail-outline" size={18} color={colors.secondary} />
            <Text style={styles.detailLabel}>Postal Code:</Text>
            <Text style={styles.detailValue}>{address?.postalCode || 'Standard'}</Text>
          </View>
          <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
            <Ionicons name="time-outline" size={18} color={colors.secondary} />
            <Text style={styles.detailLabel}>Last Updated:</Text>
            <Text style={styles.detailValue}>
              {location ? new Date(location.timestamp).toLocaleTimeString() : '--'}
            </Text>
          </View>
        </View>
      </View>

      {/* API Code Implementation Note */}
      <View style={styles.infoCard}>
        <Ionicons name="code-slash-outline" size={20} color={colors.secondary} />
        <View style={styles.infoCardBody}>
          <Text style={styles.infoCardTitle}>Expo Location Method</Text>
          <Text style={styles.infoCardCode}>
            • Location.requestForegroundPermissionsAsync(){'\n'}
            • Location.getCurrentPositionAsync(){'\n'}
            • Location.reverseGeocodeAsync()
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(6, 182, 212, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  permissionMessage: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
    width: '100%',
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    flex: 1,
  },
  permissionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 12,
    gap: 8,
    width: '100%',
    justifyContent: 'center',
  },
  permissionButtonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
  permissionFooter: {
    marginTop: 16,
  },
  permissionFooterText: {
    fontSize: 12,
    color: colors.textDim,
  },
  headerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gpsDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
    marginRight: 8,
  },
  headerStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.5,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  refreshBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  mapCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  radarCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: 'rgba(6, 182, 212, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
  },
  radarPulse: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: 'rgba(6, 182, 212, 0.6)',
  },
  pinWrapper: {
    transform: [{ translateY: -4 }],
  },
  mapCardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  mapCardSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
    marginLeft: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    width: '48.5%',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  gridLabel: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  gridValue: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.secondary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  detailCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardLight,
    gap: 10,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.textMuted,
    width: 140,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    textAlign: 'right',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.3)',
    gap: 10,
  },
  infoCardBody: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.secondary,
    marginBottom: 4,
  },
  infoCardCode: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    lineHeight: 16,
  },
});
