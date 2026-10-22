import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

interface DashboardScreenProps {
  navigation: any;
}

export default function DashboardScreen({ navigation }: DashboardScreenProps) {
  // useState hooks to demonstrate state management as required
  const [counter, setCounter] = useState<number>(0);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [userName, setUserName] = useState<string>('Student Developer');
  const [statusMessage, setStatusMessage] = useState<string>('System Ready');

  const incrementCounter = () => {
    setCounter((prev) => prev + 1);
    setStatusMessage(`Counter incremented to ${counter + 1}`);
  };

  const decrementCounter = () => {
    setCounter((prev) => Math.max(0, prev - 1));
    setStatusMessage(`Counter decremented to ${Math.max(0, counter - 1)}`);
  };

  const resetCounter = () => {
    setCounter(0);
    setStatusMessage('Counter reset to 0');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header Banner */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerSubtitle}>React Native Mobile Programming</Text>
            <Text style={styles.headerTitle}>Component Dashboard</Text>
          </View>
          <View style={styles.badge}>
            <View style={[styles.statusDot, { backgroundColor: isAvailable ? colors.accent : colors.danger }]} />
            <Text style={styles.badgeText}>{isAvailable ? 'ACTIVE' : 'AWAY'}</Text>
          </View>
        </View>

        {/* User Card with useState */}
        <View style={styles.userCard}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person-circle-outline" size={44} color={colors.primaryLight} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userRole}>Expo SDK 58 • Multi-Tab App</Text>
          </View>
          <View style={styles.switchWrapper}>
            <Text style={styles.switchLabel}>Status</Text>
            <Switch
              value={isAvailable}
              onValueChange={(val) => {
                setIsAvailable(val);
                setStatusMessage(val ? 'User status set to Active' : 'User status set to Away');
              }}
              trackColor={{ false: colors.cardLight, true: colors.accent }}
              thumbColor={colors.white}
            />
          </View>
        </View>
      </View>

      {/* State Demonstration Section using useState */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="hardware-chip-outline" size={20} color={colors.primaryLight} />
          <Text style={styles.sectionTitle}>State Management (useState)</Text>
        </View>

        <View style={styles.counterCard}>
          <Text style={styles.counterLabel}>Interactive Action Counter</Text>
          <Text style={styles.counterValue}>{counter}</Text>
          <Text style={styles.statusToast}>{statusMessage}</Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.actionBtn, styles.btnSecondary]} onPress={decrementCounter}>
              <Ionicons name="remove" size={20} color={colors.white} />
              <Text style={styles.btnText}>Decrement</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionBtn, styles.btnPrimary]} onPress={incrementCounter}>
              <Ionicons name="add" size={20} color={colors.white} />
              <Text style={styles.btnText}>Increment</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionBtn, styles.btnOutline]} onPress={resetCounter}>
              <Ionicons name="refresh" size={18} color={colors.textMuted} />
              <Text style={styles.btnOutlineText}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Feature Modules Quick Access */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="apps-outline" size={20} color={colors.primaryLight} />
          <Text style={styles.sectionTitle}>Required Modules & Tabs</Text>
        </View>

        {/* Camera Module Card */}
        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => navigation.navigate('Camera')}
          activeOpacity={0.8}
        >
          <View style={[styles.featureIconContainer, { backgroundColor: 'rgba(79, 70, 229, 0.15)' }]}>
            <Ionicons name="camera" size={28} color={colors.primaryLight} />
          </View>
          <View style={styles.featureDetails}>
            <View style={styles.featureHeaderRow}>
              <Text style={styles.featureTitle}>Camera Module</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
            </View>
            <Text style={styles.featureDesc}>
              Requests camera permission, previews live feed, captures and displays captured photos.
            </Text>
            <View style={styles.tagContainer}>
              <Text style={styles.tagText}>expo-camera</Text>
              <Text style={styles.tagText}>CameraView</Text>
              <Text style={styles.tagText}>Permissions API</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Location Module Card */}
        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => navigation.navigate('Location')}
          activeOpacity={0.8}
        >
          <View style={[styles.featureIconContainer, { backgroundColor: 'rgba(6, 182, 212, 0.15)' }]}>
            <Ionicons name="location" size={28} color={colors.secondary} />
          </View>
          <View style={styles.featureDetails}>
            <View style={styles.featureHeaderRow}>
              <Text style={styles.featureTitle}>Location Module</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
            </View>
            <Text style={styles.featureDesc}>
              Requests foreground GPS permission and displays real-time coordinates & reverse geocoded address.
            </Text>
            <View style={styles.tagContainer}>
              <Text style={styles.tagText}>expo-location</Text>
              <Text style={styles.tagText}>GPS Coordinates</Text>
              <Text style={styles.tagText}>Reverse Geocode</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Sensor Module Card */}
        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => navigation.navigate('Sensors')}
          activeOpacity={0.8}
        >
          <View style={[styles.featureIconContainer, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
            <Ionicons name="speedometer" size={28} color={colors.accent} />
          </View>
          <View style={styles.featureDetails}>
            <View style={styles.featureHeaderRow}>
              <Text style={styles.featureTitle}>Sensor Module (Accelerometer)</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
            </View>
            <Text style={styles.featureDesc}>
              Captures 3-axis motion (X, Y, Z) with live visual spirit level & physics tilt ball.
            </Text>
            <View style={styles.tagContainer}>
              <Text style={styles.tagText}>expo-sensors</Text>
              <Text style={styles.tagText}>Accelerometer</Text>
              <Text style={styles.tagText}>Real-time Gyro/Motion</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Info / Explanation Helper Box */}
      <View style={styles.explanationBox}>
        <Ionicons name="information-circle-outline" size={22} color={colors.primaryLight} />
        <View style={styles.explanationContent}>
          <Text style={styles.explanationTitle}>Presentation Tip</Text>
          <Text style={styles.explanationText}>
            Use the bottom navigation tabs to switch between the Dashboard, Camera, Location, and Accelerometer Sensor. Each screen displays permission handling and live device hardware data.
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
  headerCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 12,
    padding: 12,
  },
  avatarContainer: {
    marginRight: 10,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  userRole: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  switchWrapper: {
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 10,
    color: colors.textDim,
    marginBottom: 2,
  },
  section: {
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 8,
  },
  counterCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  counterLabel: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  counterValue: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.primaryLight,
    marginVertical: 4,
  },
  statusToast: {
    fontSize: 12,
    color: colors.accent,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    gap: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 4,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    flex: 1,
  },
  btnSecondary: {
    backgroundColor: colors.cardLight,
    flex: 1,
  },
  btnOutline: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: 12,
  },
  btnText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
  },
  btnOutlineText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  featureCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  featureIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  featureDetails: {
    flex: 1,
  },
  featureHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  featureDesc: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 3,
    lineHeight: 16,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primaryLight,
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  explanationBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(79, 70, 229, 0.3)',
    gap: 10,
  },
  explanationContent: {
    flex: 1,
  },
  explanationTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryLight,
    marginBottom: 2,
  },
  explanationText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
});
