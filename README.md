# React Native Components and Tabs

**Name:** Russell Renz Cutanda  
**Section:** IT3R10  

## Description

This is a React Native and Expo mobile application that demonstrates reusable components and bottom tab navigation (`@react-navigation/bottom-tabs`). It includes a dashboard overview and screens that request device permissions for hardware features:

- **Dashboard** – Main overview screen linking to the app's feature tabs.
- **Camera & Photos** – Camera screen using `expo-camera` with camera permission handling.
- **GPS Location** – Location screen using `expo-location` with location permission handling.
- **Motion Sensors** – Accelerometer and motion sensor screen using `expo-sensors`.

## Requirements

- [Node.js](https://nodejs.org/) (LTS recommended)
- [Expo Go](https://expo.dev/go) on a physical device, or an Android/iOS emulator

## How to Run

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo development server:

   ```bash
   npx expo start
   ```

3. Open the app by scanning the QR code with Expo Go, or run a specific platform target:

   ```bash
   npm run android
   npm run ios
   npm run web
   ```
