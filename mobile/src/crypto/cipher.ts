import { gcm } from '@noble/ciphers/aes';
import { utf8ToBytes, bytesToUtf8 } from '@noble/hashes/utils';
import { DecryptedVaultData } from '../types/vault';

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// Helpers chuyển đổi Base64 thuần JS, hoạt động ổn định 100% trên Hermes (React Native)
function bytesToBase64(bytes: Uint8Array): string {
  let result = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < len ? bytes[i + 1] : 0;
    const b2 = i + 2 < len ? bytes[i + 2] : 0;

    result += BASE64_CHARS[b0 >> 2];
    result += BASE64_CHARS[((b0 & 3) << 4) | (b1 >> 4)];
    result += i + 1 < len ? BASE64_CHARS[((b1 & 15) << 2) | (b2 >> 6)] : '=';
    result += i + 2 < len ? BASE64_CHARS[b2 & 63] : '=';
  }
  return result;
}

function base64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  let padding = 0;
  if (clean.endsWith('==')) padding = 2;
  else if (clean.endsWith('=')) padding = 1;

  const byteLength = (clean.length * 3) / 4 - padding;
  const bytes = new Uint8Array(byteLength);
  let byteIndex = 0;

  for (let i = 0; i < clean.length; i += 4) {
    const c0 = BASE64_CHARS.indexOf(clean[i]);
    const c1 = BASE64_CHARS.indexOf(clean[i + 1]);
    const c2 = clean[i + 2] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 2]);
    const c3 = clean[i + 3] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 3]);

    if (byteIndex < byteLength) bytes[byteIndex++] = (c0 << 2) | (c1 >> 4);
    if (byteIndex < byteLength) bytes[byteIndex++] = ((c1 & 15) << 4) | (c2 >> 2);
    if (byteIndex < byteLength) bytes[byteIndex++] = ((c2 & 3) << 6) | c3;
  }
  return bytes;
}

export interface EncryptedResult {
  encryptedPayload: string; // Base64
  iv: string;               // Base64 (12 bytes)
  authTag: string;          // Base64 (16 bytes)
}

/**
 * Mã hóa dữ liệu mật khẩu (AES-256-GCM) trực tiếp trên iPhone
 */
export function encryptVaultData(
  data: DecryptedVaultData,
  encryptionKey: Uint8Array
): EncryptedResult {
  if (typeof crypto === 'undefined' || typeof crypto.getRandomValues !== 'function') {
    throw new Error('CSPRNG không khả dụng: thiếu crypto.getRandomValues');
  }

  // 1. Sinh IV ngẫu nhiên 12 bytes chuẩn GCM từ CSPRNG phần cứng
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);

  // 2. Chuyển payload thành bytes
  const plaintextJson = JSON.stringify(data);
  const plaintextBytes = utf8ToBytes(plaintextJson);

  // 3. Thực hiện mã hóa AES-256-GCM
  const aesGcm = gcm(encryptionKey, iv);
  const ciphertextWithTag = aesGcm.encrypt(plaintextBytes);

  // GCM gắn 16 bytes auth tag ở cuối ciphertext
  const tagLength = 16;
  const ciphertext = ciphertextWithTag.slice(0, ciphertextWithTag.length - tagLength);
  const authTag = ciphertextWithTag.slice(ciphertextWithTag.length - tagLength);

  return {
    encryptedPayload: bytesToBase64(ciphertext),
    iv: bytesToBase64(iv),
    authTag: bytesToBase64(authTag),
  };
}

/**
 * Giải mã dữ liệu mật khẩu (AES-256-GCM) trực tiếp trên iPhone
 */
export function decryptVaultData(
  encryptedPayloadBase64: string,
  ivBase64: string,
  authTagBase64: string,
  encryptionKey: Uint8Array
): DecryptedVaultData {
  const ciphertext = base64ToBytes(encryptedPayloadBase64);
  const iv = base64ToBytes(ivBase64);
  const authTag = base64ToBytes(authTagBase64);

  // Nối ciphertext + authTag lại để AES-GCM kiểm tra toàn vẹn
  const combined = new Uint8Array(ciphertext.length + authTag.length);
  combined.set(ciphertext);
  combined.set(authTag, ciphertext.length);

  const aesGcm = gcm(encryptionKey, iv);
  const decryptedBytes = aesGcm.decrypt(combined);
  const decryptedJson = bytesToUtf8(decryptedBytes);

  return JSON.parse(decryptedJson) as DecryptedVaultData;
}

