import 'react-native-get-random-values';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AbstraxionProvider } from '@burnt-labs/abstraxion-react-native';
import { AppNavigator } from './navigation/AppNavigator';

// Polyfills
import { Buffer } from 'buffer';
import crypto from 'react-native-quick-crypto';

global.crypto = crypto;
global.Buffer = Buffer;

const treasuryConfig = {
  treasury: process.env.EXPO_PUBLIC_TREASURY_CONTRACT_ADDRESS,
  gasPrice: "0.001uxion",
  rpcUrl: process.env.EXPO_PUBLIC_RPC_ENDPOINT || "https://rpc.testnet.xion.burnt.com",
  restUrl: process.env.EXPO_PUBLIC_REST_ENDPOINT || "https://api.testnet.xion.burnt.com",
  callbackUrl: "melofan://auth",
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AbstraxionProvider config={treasuryConfig}>
        <AppNavigator />
        <StatusBar style="auto" />
      </AbstraxionProvider>
    </SafeAreaProvider>
  );
}