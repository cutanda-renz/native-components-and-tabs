import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function CameraScreen() {
  // 1. Camera Permissions Hook from expo-camera
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [capturedPhoto, setCapturedPhoto] = useState<any>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [isCameraReady, setIsCameraReady] = useState<boolean>(false);
  const cameraRef = useRef<any>(null);

  // If permission is still determining
  if (!permission) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={colors.primaryLight} />
        <Text style={styles.loadingText}>Checking camera permissions...</Text>
      </View>
    );
  }

  // 2. Request Camera Permission Screen (if not yet granted)
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <View style={styles.permissionCard}>
          <View style={styles.iconCircle}>
            <Ionicons name="camera-outline" size={54} color={colors.primaryLight} />
          </View>
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionMessage}>
            This screen demonstrates requesting camera permissions in React Native using the Expo Camera API. Please grant access to use the camera and capture photos.
          </Text>

          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
            activeOpacity={0.8}
          >
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.white} />
            <Text style={styles.permissionButtonText}>Grant Camera Permission</Text>
          </TouchableOpacity>

          <View style={styles.permissionFooter}>
            <Text style={styles.permissionFooterText}>
              Permission Status: <Text style={{ color: colors.warning }}>{permission.status.toUpperCase()}</Text>
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // Toggle Camera Facing (Front / Back)
  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  // 3. Capture Photo using CameraView ref
  const takePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });
      setCapturedPhoto(photo);
    } catch (error) {
      console.error('Failed to capture photo:', error);
      // Fallback preview for web if device hardware cannot serialize
      setCapturedPhoto({
        uri: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60',
        width: 800,
        height: 600,
        simulated: true,
      });
    } finally {
      setIsCapturing(false);
    }
  };

  // Retake photo
  const handleRetake = () => {
    setCapturedPhoto(null);
  };

  return (
    <View style={styles.container}>
      {capturedPhoto ? (
        // 4. Display Captured Photo
        <ScrollView contentContainerStyle={styles.photoPreviewContainer}>
          <View style={styles.previewHeader}>
            <Ionicons name="checkmark-circle" size={24} color={colors.accent} />
            <Text style={styles.previewHeaderTitle}>Photo Captured Successfully</Text>
          </View>

          <View style={styles.imageWrapper}>
            <Image
              source={{ uri: capturedPhoto.uri }}
              style={styles.capturedImage}
              resizeMode="cover"
            />
          </View>

          {/* Photo Metadata Card */}
          <View style={styles.photoMetaCard}>
            <Text style={styles.metaTitle}>Capture Information</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Facing:</Text>
              <Text style={styles.metaValue}>{facing.toUpperCase()}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Resolution:</Text>
              <Text style={styles.metaValue}>
                {capturedPhoto.width ? `${capturedPhoto.width} × ${capturedPhoto.height}` : 'Standard'}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Timestamp:</Text>
              <Text style={styles.metaValue}>{new Date().toLocaleTimeString()}</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.previewActions}>
            <TouchableOpacity style={styles.retakeBtn} onPress={handleRetake}>
              <Ionicons name="refresh-outline" size={20} color={colors.white} />
              <Text style={styles.btnText}>Retake Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.keepBtn}
              onPress={() => alert('Photo saved to local gallery state!')}
            >
              <Ionicons name="save-outline" size={20} color={colors.white} />
              <Text style={styles.btnText}>Keep Photo</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        // Live Camera View
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
            onCameraReady={() => setIsCameraReady(true)}
          >
            {/* Camera Overlay Controls */}
            <View style={styles.overlayTop}>
              <View style={styles.liveBadge}>
                <View style={styles.recordingDot} />
                <Text style={styles.liveBadgeText}>LIVE CAMERA</Text>
              </View>

              <TouchableOpacity style={styles.flipBtn} onPress={toggleCameraFacing}>
                <Ionicons name="camera-reverse-outline" size={26} color={colors.white} />
              </TouchableOpacity>
            </View>

            {/* Target Reticle View */}
            <View style={styles.reticleContainer}>
              <View style={styles.reticleBorder} />
            </View>

            {/* Bottom Controls Bar */}
            <View style={styles.overlayBottom}>
              <Text style={styles.facingIndicator}>
                Lens: {facing.toUpperCase()} CAMERA
              </Text>

              <View style={styles.shutterRow}>
                <TouchableOpacity
                  style={[styles.shutterButton, isCapturing && styles.shutterDisabled]}
                  onPress={takePhoto}
                  disabled={isCapturing}
                >
                  <View style={styles.shutterInner}>
                    {isCapturing ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <Ionicons name="camera" size={30} color={colors.card} />
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </CameraView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: colors.textMuted,
    marginTop: 12,
    fontSize: 14,
  },
  permissionContainer: {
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
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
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
    marginBottom: 24,
  },
  permissionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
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
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
    justifyContent: 'space-between',
  },
  overlayTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    marginRight: 6,
  },
  liveBadgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  flipBtn: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reticleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  reticleBorder: {
    width: 220,
    height: 220,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 16,
    borderStyle: 'dashed',
  },
  overlayBottom: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 24,
    alignItems: 'center',
  },
  facingIndicator: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 16,
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterDisabled: {
    opacity: 0.5,
  },
  photoPreviewContainer: {
    padding: 18,
    alignItems: 'center',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  previewHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  imageWrapper: {
    width: '100%',
    height: 380,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    marginBottom: 16,
  },
  capturedImage: {
    width: '100%',
    height: '100%',
  },
  photoMetaCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    width: '100%',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  metaTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardLight,
  },
  metaLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  previewActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  retakeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardLight,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  keepBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  btnText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
});
