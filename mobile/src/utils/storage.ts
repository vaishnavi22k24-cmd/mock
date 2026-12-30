import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

const KEYCHAIN_SERVICE = 'com.portfoliopilot.app.jwt';
const TOKEN_FALLBACK_KEY = '@pp_auth_token_fallback';
export const API_URL_STORAGE_KEY = '@pp_api_base_url';
export const ONBOARDING_STORAGE_KEY = '@pp_onboarding_done';
export const WIZARD_DRAFT_PREFIX = '@pp_wizard_draft_';

export async function saveAuthToken(token: string): Promise<void> {
  try {
    await Keychain.setGenericPassword('portfoliopilot-jwt', token, {
      service: KEYCHAIN_SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    await AsyncStorage.removeItem(TOKEN_FALLBACK_KEY);
  } catch {
    // Fallback to AsyncStorage on devices where Android Keystore is unavailable
    await AsyncStorage.setItem(TOKEN_FALLBACK_KEY, token);
  }
}

export async function getAuthToken(): Promise<string | null> {
  try {
    const creds = await Keychain.getGenericPassword({ service: KEYCHAIN_SERVICE });
    if (creds && typeof creds !== 'boolean' && creds.password) {
      return creds.password;
    }
  } catch {
    // ignore and try fallback
  }
  try {
    return await AsyncStorage.getItem(TOKEN_FALLBACK_KEY);
  } catch {
    return null;
  }
}

export async function clearAuthToken(): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
  } catch {
    // ignore
  }
  try {
    await AsyncStorage.removeItem(TOKEN_FALLBACK_KEY);
  } catch {
    // ignore
  }
}

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  async getRaw(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async set(key: string, value: unknown): Promise<void> {
    try {
      await AsyncStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } catch {
      // ignore storage quota / IO errors
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};
