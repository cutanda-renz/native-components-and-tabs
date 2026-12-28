# Reflection

I built this React Native and Expo SDK 58 app to showcase mobile components and bottom tab navigation. It has four screens: a Dashboard using `useState` for an interactive counter and availability switch; a Camera screen using `expo-camera` to request permission, switch lenses, and capture photos; a Location screen using `expo-location` for GPS coordinates and reverse geocoding; and a Sensors screen using `expo-sensors` to read Accelerometer and Gyroscope data.

I created it in TypeScript by organizing the project into a shared theme, a bottom-tab navigator, and modular screen components under `src/screens/`, with Expo permissions configured in `app.json`.

My main struggles involved dependencies and hardware testing across devices. Early on, vector icons needed the missing `expo-font` peer dependency added to `package.json` and `app.json`. Testing hardware features was also challenging because emulators and desktop browsers do not provide physical motion sensors, so I added a simulated demo mode in the Sensors screen and clear permission prompts for Camera and Location. Building this app strengthened my understanding of Expo APIs, state management, and cross-platform mobile development.
