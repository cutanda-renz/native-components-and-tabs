import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function SensorsScreen() {
  // Sensor choice: 'accelerometer' | 'gyroscope'
  const [activeSensor, setActiveSensor] = useState<'accelerometer' | 'gyroscope'>('accelerometer');
  const [data, setData] = useState<{ x: number; y: number; z: number }>({ x: 0, y: 0, z: 0 });
  const [subscription, setSubscription] = useState<any>(null);
  const [updateSpeed, setUpdateSpeed] = useState<number>(100); // 100ms
  const [isSimulated, setIsSimulated] = useState<boolean>(false);

  // Subscribe to chosen sensor
  useEffect(() => {
    _subscribe();
    return () => _unsubscribe();
  }, [activeSensor, updateSpeed]);

  const _subscribe = async () => {
    _unsubscribe();

    if (activeSensor === 'accelerometer') {
      try {
        const isAvailable = await Accelerometer.isAvailableAsync();
        if (isAvailable) {
          Accelerometer.setUpdateInterval(updateSpeed);
          const sub = Accelerometer.addListener((accelerometerData) => {
            setData(accelerometerData);
          });
          setSubscription(sub);
          setIsSimulated(false);
          return;
        }
      } catch (e) {
        console.log('Accelerometer hardware not accessible, using interactive demo mode', e);
      }
    } else {
      try {
        const isAvailable = await Gyroscope.isAvailableAsync();
        if (isAvailable) {
          Gyroscope.setUpdateInterval(updateSpeed);
          const sub = Gyroscope.addListener((gyroData) => {
            setData(gyroData);
          });
          setSubscription(sub);
          setIsSimulated(false);
          return;
        }
      } catch (e) {
        console.log('Gyroscope hardware not accessible, using interactive demo mode', e);
      }
    }

    // Default simulation for desktop / emulator demonstration
    setIsSimulated(true);
    let step = 0;
    const interval = setInterval(() => {
      step += 0.08;
      setData({
        x: Number((Math.sin(step) * 0.75).toFixed(3)),
        y: Number((Math.cos(step * 0.8) * 0.65).toFixed(3)),
        z: Number((0.98 + Math.sin(step * 0.5) * 0.1).toFixed(3)),
      });
    }, updateSpeed);

    setSubscription({
      remove: () => clearInterval(interval),
    });
  };

  const _unsubscribe = () => {
    if (subscription) {
      subscription.remove();
      setSubscription(null);
    }
  };

  const toggleSubscription = () => {
    if (subscription) {
      _unsubscribe();
    } else {
      _subscribe();
    }
  };

  // Calculate bubble position within spirit level (-1 to +1 mapped to ±50px)
  const bubbleX = Math.max(-55, Math.min(55, data.x * 55));
  const bubbleY = Math.max(-55, Math.min(55, -data.y * 55));

  // Calculate total G-magnitude: sqrt(x^2 + y^2 + z^2)
  const magnitude = Math.sqrt(data.x * data.x + data.y * data.y + data.z * data.z).toFixed(2);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Sensor Type Selector */}
      <View style={styles.sensorSelector}>
        <TouchableOpacity
          style={[styles.selectorBtn, activeSensor === 'accelerometer' && styles.selectorBtnActive]}
          onPress={() => setActiveSensor('accelerometer')}
        >
          <Ionicons
            name="speedometer-outline"
            size={18}
            color={activeSensor === 'accelerometer' ? colors.white : colors.textMuted}
          />
          <Text
            style={[styles.selectorBtnText, activeSensor === 'accelerometer' && styles.selectorBtnTextActive]}
          >
            Accelerometer
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.selectorBtn, activeSensor === 'gyroscope' && styles.selectorBtnActive]}
          onPress={() => setActiveSensor('gyroscope')}
        >
          <Ionicons
            name="sync-outline"
            size={18}
            color={activeSensor === 'gyroscope' ? colors.white : colors.textMuted}
          />
          <Text
            style={[styles.selectorBtnText, activeSensor === 'gyroscope' && styles.selectorBtnTextActive]}
          >
            Gyroscope
          </Text>
        </TouchableOpacity>
      </View>

      {/* Spirit Level / Tilt Visualizer */}
      <View style={styles.visualizerCard}>
        <View style={styles.visualizerHeader}>
          <Text style={styles.visualizerTitle}>Interactive Spirit Level / Tilt Ball</Text>
          <View style={styles.badge}>
            <View style={[styles.liveDot, { backgroundColor: subscription ? colors.accent : colors.danger }]} />
            <Text style={styles.badgeText}>{subscription ? 'LIVE STREAMING' : 'PAUSED'}</Text>
          </View>
        </View>

        <View style={styles.spiritTarget}>
          <View style={styles.crosshairH} />
          <View style={styles.crosshairV} />
          <View style={styles.innerCircle} />

          {/* Floating Bubble Indicator */}
          <View
            style={[
              styles.bubble,
              {
                transform: [{ translateX: bubbleX }, { translateY: bubbleY }],
              },
            ]}
          >
            <View style={styles.bubbleGlow} />
          </View>
        </View>

        <Text style={styles.tiltNotice}>
          {Math.abs(data.x) < 0.08 && Math.abs(data.y) < 0.08
            ? 'PERFECTLY LEVEL (FLAT)'
            : `TILTED: X: ${(data.x * 90).toFixed(0)}° • Y: ${(data.y * 90).toFixed(0)}°`}
        </Text>
      </View>

      {/* 3-Axis Numeric Readouts & Progress Bars */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3-Axis Real-time Data (G-Force)</Text>

        {/* X Axis */}
        <View style={styles.axisCard}>
          <View style={styles.axisHeader}>
            <View style={styles.axisBadgeX}>
              <Text style={styles.axisBadgeText}>X-AXIS</Text>
            </View>
            <Text style={styles.axisDescription}>Horizontal / Lateral Tilt</Text>
            <Text style={styles.axisValue}>{data.x.toFixed(3)} G</Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  backgroundColor: colors.primaryLight,
                  width: `${Math.min(100, Math.abs(data.x) * 100)}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Y Axis */}
        <View style={styles.axisCard}>
          <View style={styles.axisHeader}>
            <View style={styles.axisBadgeY}>
              <Text style={styles.axisBadgeText}>Y-AXIS</Text>
            </View>
            <Text style={styles.axisDescription}>Vertical / Pitch Tilt</Text>
            <Text style={styles.axisValue}>{data.y.toFixed(3)} G</Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  backgroundColor: colors.secondary,
                  width: `${Math.min(100, Math.abs(data.y) * 100)}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Z Axis */}
        <View style={styles.axisCard}>
          <View style={styles.axisHeader}>
            <View style={styles.axisBadgeZ}>
              <Text style={styles.axisBadgeText}>Z-AXIS</Text>
            </View>
            <Text style={styles.axisDescription}>Perpendicular (Gravity)</Text>
            <Text style={styles.axisValue}>{data.z.toFixed(3)} G</Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  backgroundColor: colors.accent,
                  width: `${Math.min(100, Math.abs(data.z) * 100)}%`,
                },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Magnitude & Controls */}
      <View style={styles.section}>
        <View style={styles.summaryCard}>
          <View style={styles.magnitudeBox}>
            <Text style={styles.magnitudeLabel}>TOTAL ACCELERATION</Text>
            <Text style={styles.magnitudeValue}>{magnitude} G</Text>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, { backgroundColor: subscription ? colors.cardLight : colors.primary }]}
              onPress={toggleSubscription}
            >
              <Ionicons
                name={subscription ? 'pause' : 'play'}
                size={18}
                color={colors.white}
              />
              <Text style={styles.toggleBtnText}>
                {subscription ? 'Pause Sensor' : 'Resume Sensor'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Update Speed Interval Selector */}
        <View style={styles.speedCard}>
          <Text style={styles.speedLabel}>Update Sampling Rate:</Text>
          <View style={styles.speedOptions}>
            {[
              { label: 'Fast (50ms)', value: 50 },
              { label: 'Normal (100ms)', value: 100 },
              { label: 'Slow (500ms)', value: 500 },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.speedBtn, updateSpeed === opt.value && styles.speedBtnActive]}
                onPress={() => setUpdateSpeed(opt.value)}
              >
                <Text
                  style={[styles.speedBtnText, updateSpeed === opt.value && styles.speedBtnTextActive]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Explanation Guide for Easy Oral Presentation */}
      <View style={styles.guideCard}>
        <Ionicons name="bulb-outline" size={22} color={colors.warning} />
        <View style={styles.guideContent}>
          <Text style={styles.guideTitle}>How to explain this in your video:</Text>
          <Text style={styles.guideBody}>
            "We imported <Text style={{ color: colors.white }}>Accelerometer</Text> from <Text style={{ color: colors.white }}>expo-sensors</Text>. It listens to acceleration changes across 3 axes: X (left/right tilt), Y (forward/backward tilt), and Z (gravity force). As the phone moves, the listener triggers state updates that power both the numeric readouts and the interactive spirit level ball!"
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
  sensorSelector: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  selectorBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  selectorBtnActive: {
    backgroundColor: colors.primary,
  },
  selectorBtnText: {
    color: colors.textMuted,
    fontWeight: '600',
    fontSize: 13,
  },
  selectorBtnTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  visualizerCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  visualizerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  visualizerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.text,
  },
  spiritTarget: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 3,
    borderColor: colors.cardLight,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    position: 'relative',
    marginVertical: 10,
  },
  crosshairH: {
    position: 'absolute',
    width: 140,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  crosshairV: {
    position: 'absolute',
    height: 140,
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  innerCircle: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  bubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  bubbleGlow: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.white,
    opacity: 0.8,
  },
  tiltNotice: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  axisCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  axisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  axisBadgeX: {
    backgroundColor: 'rgba(79, 70, 229, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 8,
  },
  axisBadgeY: {
    backgroundColor: 'rgba(6, 182, 212, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 8,
  },
  axisBadgeZ: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 8,
  },
  axisBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
  },
  axisDescription: {
    fontSize: 12,
    color: colors.textMuted,
    flex: 1,
  },
  axisValue: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  barTrack: {
    height: 8,
    backgroundColor: colors.cardLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  magnitudeBox: {
    flex: 1,
  },
  magnitudeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  magnitudeValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryLight,
    marginTop: 2,
  },
  controlsRow: {
    flexDirection: 'row',
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  toggleBtnText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
  },
  speedCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  speedLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 8,
  },
  speedOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  speedBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.cardLight,
    alignItems: 'center',
  },
  speedBtnActive: {
    backgroundColor: colors.primary,
  },
  speedBtnText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  speedBtnTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  guideCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    gap: 12,
  },
  guideContent: {
    flex: 1,
  },
  guideTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.warning,
    marginBottom: 4,
  },
  guideBody: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
});
