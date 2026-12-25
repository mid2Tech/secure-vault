import AsyncStorage from '@react-native-async-storage/async-storage';
import { EncryptedVaultItem, Category, AuthSession } from '../types/vault';

const STORAGE_VAULT_ITEMS = 'secure_vault_cached_items';
const STORAGE_CATEGORIES = 'secure_vault_cached_categories';
const STORAGE_AUTH_SESSION = 'secure_vault_auth_session';
const STORAGE_LAST_SYNC = 'secure_vault_last_sync_timestamp';
const STORAGE_API_BASE_URL = 'secure_vault_api_base_url';

export async function saveApiBaseUrl(url: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_API_BASE_URL, url.trim());
}

export async function getSavedApiBaseUrl(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_API_BASE_URL);
}

export async function saveLocalVault(items: EncryptedVaultItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_VAULT_ITEMS, JSON.stringify(items));
  await AsyncStorage.setItem(STORAGE_LAST_SYNC, new Date().toISOString());
}

export async function getLocalVault(): Promise<EncryptedVaultItem[]> {
  const json = await AsyncStorage.getItem(STORAGE_VAULT_ITEMS);
  return json ? JSON.parse(json) : [];
}

export async function saveLocalCategories(categories: Category[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_CATEGORIES, JSON.stringify(categories));
}

export async function getLocalCategories(): Promise<Category[]> {
  const json = await AsyncStorage.getItem(STORAGE_CATEGORIES);
  return json ? JSON.parse(json) : [];
}

export async function saveAuthSession(session: AuthSession): Promise<void> {
  await AsyncStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(session));
}

export async function getAuthSession(): Promise<AuthSession | null> {
  const json = await AsyncStorage.getItem(STORAGE_AUTH_SESSION);
  return json ? JSON.parse(json) : null;
}

export async function clearLocalData(): Promise<void> {
  await AsyncStorage.multiRemove([
    STORAGE_VAULT_ITEMS,
    STORAGE_CATEGORIES,
    STORAGE_AUTH_SESSION,
    STORAGE_LAST_SYNC,
  ]);
}

