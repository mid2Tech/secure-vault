import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { hkdf } from '@noble/hashes/hkdf';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils';

export interface DerivedKeys {
  masterKeyHex: string;
  encryptionKey: Uint8Array; // 32 bytes (256 bits) for AES-256-GCM
  encryptionKeyHex: string;
  authHash: string;          // Sent to backend for authentication (never leaves plain)
}

/**
 * Tạo Salt ngẫu nhiên 32 bytes (hex) bằng CSPRNG phần cứng
 */
export function generateRandomSalt(): string {
  if (typeof crypto === 'undefined' || typeof crypto.getRandomValues !== 'function') {
    throw new Error('CSPRNG không khả dụng: thiếu crypto.getRandomValues');
  }
  const saltBytes = new Uint8Array(32);
  crypto.getRandomValues(saltBytes);
  return bytesToHex(saltBytes);
}

/**
 * KDF (Key Derivation Function):
 * Chuyển Master Password + Salt thành Khóa mã hóa (Encryption Key) & Auth Hash
 */
export async function deriveVaultKeys(
  masterPassword: string,
  saltHex: string,
  iterations: number = 600000
): Promise<DerivedKeys> {
  const passwordBytes = utf8ToBytes(masterPassword);
  const saltBytes = hexToBytes(saltHex);

  // 1. Chạy PBKDF2-HMAC-SHA256 để sinh ra Master Key 32 bytes
  const masterKey = pbkdf2(sha256, passwordBytes, saltBytes, {
    c: iterations,
    dkLen: 32,
  });

  // 2. Tách Master Key bằng HKDF thành 2 khóa riêng biệt:
  // - Khóa 1: Encryption Key dùng cho AES-256-GCM trên điện thoại
  const encryptionKey = hkdf(
    sha256,
    masterKey,
    saltBytes,
    utf8ToBytes('vault_encryption_key_v1'),
    32
  );

  // - Khóa 2: Auth Hash gửi lên Backend để đăng nhập (Backend băm tiếp qua BCrypt)
  const authKeyBytes = hkdf(
    sha256,
    masterKey,
    saltBytes,
    utf8ToBytes('server_authentication_hash_v1'),
    32
  );

  return {
    masterKeyHex: bytesToHex(masterKey),
    encryptionKey,
    encryptionKeyHex: bytesToHex(encryptionKey),
    authHash: bytesToHex(authKeyBytes),
  };
}

