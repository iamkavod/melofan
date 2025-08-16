import "react-native-reanimated";
import "react-native-get-random-values";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";

import { AbstraxionProvider } from "@burnt-labs/abstraxion-react-native";
import { AppNavigator } from "../navigation/AppNavigator";

import { Buffer } from "buffer";
import crypto from "react-native-quick-crypto";
global.crypto = crypto;
global.Buffer = Buffer;

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const treasuryConfig = {
  treasury: process.env.EXPO_PUBLIC_TREASURY_CONTRACT_ADDRESS,
  gasPrice: "0.001uxion",
  rpcUrl: process.env.EXPO_PUBLIC_RPC_ENDPOINT || "https://rpc.testnet.xion.burnt.com",
  restUrl: process.env.EXPO_PUBLIC_REST_ENDPOINT || "https://api.testnet.xion.burnt.com",
  callbackUrl: "superfan://auth",
};

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <AbstraxionProvider config={treasuryConfig}>
      <AppNavigator />
      <StatusBar style="auto" />
    </AbstraxionProvider>
  );
}
