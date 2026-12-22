import {
  LogBox,
} from "react-native";

import {
  Stack,
  SplashScreen,
} from "expo-router";

import { useFonts } from "expo-font";

import {
  SpaceGrotesk_300Light,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";

import { AuthProvider } from "@/store/AuthContext";

/*
 * Ignoramos únicamente este error específico
 * de React Native Web / Safari.
 */
LogBox.ignoreLogs([
  "Cannot find single active touch.",
]);

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceGrotesk_300Light,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });

  if (!loaded) {
    return null;
  }

  SplashScreen.hide();

  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </AuthProvider>
  );
}