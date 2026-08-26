import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const tokenKey = "mhealth.auth.token";

async function getToken() {
    if (Platform.OS === "web") return globalThis.localStorage.getItem(tokenKey);
    return SecureStore.getItemAsync(tokenKey);
}

async function setToken(token: string) {
    if (Platform.OS === "web") {
        globalThis.localStorage.setItem(tokenKey, token);
        return;
    }
    await SecureStore.setItemAsync(tokenKey, token);
}

async function clearToken() {
    if (Platform.OS === "web") {
        globalThis.localStorage.removeItem(tokenKey);
        return;
    }
    await SecureStore.deleteItemAsync(tokenKey);
}

export const authStorage = {
    getToken,
    setToken,
    clearToken,
};
