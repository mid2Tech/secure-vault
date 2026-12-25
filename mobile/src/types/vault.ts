// TypeScript Interfaces for Secure Vault (Zero-Knowledge)

export type VaultItemType = 'LOGIN' | 'CARD' | 'SECURE_NOTE' | 'BANK';

export interface DecryptedVaultData {
  title: string;
  username: string;
  password: string;
  url?: string;
  notes?: string;
  customFields?: Record<string, string>;
}

export interface EncryptedVaultItem {
  id: string;
  userId: string;
  categoryId?: string;
  type: VaultItemType;
  encryptedPayload: string; // Base64 AES-256-GCM
  iv: string;              // Base64 12 bytes
  authTag: string;         // Base64 16 bytes
  domain?: string;
  lastRotatedAt: string;   // ISO string
  rotationPeriodDays: number; // Mặc định 180 ngày
  isFavorite: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  
  // Client calculated
  ageInDays?: number;
  daysUntilRotation?: number;
  needsRotation?: boolean;
}

export interface DecryptedVaultItem extends EncryptedVaultItem {
  data: DecryptedVaultData;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface AuthSession {
  token: string;
  userId: string;
  email: string;
  salt: string;
  iterations: number;
  encryptionKey?: string; // Hex key stored in memory / iOS Secure Enclave only
}

