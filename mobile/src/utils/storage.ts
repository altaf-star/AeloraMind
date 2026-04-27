import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

/**
 * Wrapper around SecureStore that falls back to AsyncStorage on web (where
 * SecureStore isn't available). All token storage flows through here.
 */

const useSecure = Platform.OS !== "web";

export async function setItem(key: string, value: string): Promise<void> {
  if (useSecure) {
    await SecureStore.setItemAsync(key, value);
  } else {
    await AsyncStorage.setItem(key, value);
  }
}

export async function getItem(key: string): Promise<string | null> {
  if (useSecure) {
    return SecureStore.getItemAsync(key);
  }
  return AsyncStorage.getItem(key);
}

export async function deleteItem(key: string): Promise<void> {
  if (useSecure) {
    await SecureStore.deleteItemAsync(key);
  } else {
    await AsyncStorage.removeItem(key);
  }
}

export const Keys = {
  ACCESS_TOKEN: "aelora.accessToken",
  REFRESH_TOKEN: "aelora.refreshToken",
  USER: "aelora.user",
  DEVICE_TOKEN: "aelora.deviceToken",
} as const;
