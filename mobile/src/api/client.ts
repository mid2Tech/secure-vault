import { EncryptedVaultItem, Category, AuthSession } from '../types/vault';

// Địa chỉ IP mạng LAN của máy tính để iPhone 12 Pro Max kết nối trực tiếp
export const DEFAULT_API_BASE_URL = 'http://10.10.133.195:8080/api';

let activeToken: string | null = null;
let customBaseUrl: string = DEFAULT_API_BASE_URL;

export function setAuthToken(token: string | null) {
  activeToken = token;
}

export function setApiBaseUrl(url: string) {
  const cleaned = url.trim().replace(/\/+$/, '');
  customBaseUrl = cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

export function getApiBaseUrl(): string {
  return customBaseUrl;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  const response = await fetch(`${customBaseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Lỗi máy chủ (${response.status})`);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const ApiClient = {
  preLogin: (email: string) =>
    request<{ salt: string; iterations: number }>(`/auth/pre-login?email=${encodeURIComponent(email)}`),

  register: (email: string, authHash: string, salt: string, iterations: number = 600000) =>
    request<AuthSession>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, authHash, salt, iterations }),
    }),

  login: (email: string, authHash: string) =>
    request<AuthSession>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, authHash }),
    }),

  getVault: () => request<EncryptedVaultItem[]>('/vault'),

  createVaultItem: (item: Partial<EncryptedVaultItem>) =>
    request<EncryptedVaultItem>('/vault', {
      method: 'POST',
      body: JSON.stringify(item),
    }),

  updateVaultItem: (id: string, item: Partial<EncryptedVaultItem>) =>
    request<EncryptedVaultItem>(`/vault/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),

  rotatePassword: (id: string, item: Partial<EncryptedVaultItem>) =>
    request<EncryptedVaultItem>(`/vault/${id}/rotate`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),

  deleteVaultItem: (id: string) =>
    request<void>(`/vault/${id}`, {
      method: 'DELETE',
    }),

  getRotationAlerts: () => request<EncryptedVaultItem[]>('/vault/rotation-alerts'),

  getCategories: () => request<Category[]>('/categories'),

  // Universal Clipboard: Gửi mật khẩu từ iPhone sang Windows Clipboard
  syncToPC: (text: string) =>
    request<{ status: string; message: string }>('/sync/clipboard', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
};

