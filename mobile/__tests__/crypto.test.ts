import { generateRandomSalt, deriveVaultKeys } from '../src/crypto/kdf';
import { encryptVaultData, decryptVaultData } from '../src/crypto/cipher';
import {
  generateSecurePassword,
  DEFAULT_GENERATOR_OPTIONS,
  BANKING_GENERATOR_OPTIONS,
} from '../src/crypto/generator';

describe('Zero-Knowledge Crypto Suite', () => {
  test('generateRandomSalt creates unique 32-byte hex salts', () => {
    const s1 = generateRandomSalt();
    const s2 = generateRandomSalt();
    expect(s1).toHaveLength(64);
    expect(s2).toHaveLength(64);
    expect(s1).not.toBe(s2);
  });

  test('deriveVaultKeys splits Master Password into separate EncryptionKey and AuthHash', async () => {
    const salt = generateRandomSalt();
    // Dùng 1000 iterations trong unit test để chạy nhanh trên máy 8GB RAM
    const k1 = await deriveVaultKeys('MyS3cretMaster!', salt, 1000);
    const k2 = await deriveVaultKeys('MyS3cretMaster!', salt, 1000);
    const kDiff = await deriveVaultKeys('WrongMaster!', salt, 1000);

    expect(k1.encryptionKey).toHaveLength(32);
    expect(k1.encryptionKeyHex).not.toBe(k1.authHash);
    expect(k1.authHash).toBe(k2.authHash);
    expect(k1.encryptionKeyHex).toBe(k2.encryptionKeyHex);
    expect(k1.authHash).not.toBe(kDiff.authHash);
  });

  test('AES-256-GCM encrypts & decrypts Vietnamese Unicode + rejects tampering', async () => {
    const salt = generateRandomSalt();
    const { encryptionKey } = await deriveVaultKeys('VaultKey#2026', salt, 1000);

    const payload = {
      title: 'Ngân hàng Techcombank 🏦',
      username: 'nhat.nguyen@example.com',
      password: 'P@ss!#987_TiếngViệt',
    };

    const enc1 = encryptVaultData(payload, encryptionKey);
    const enc2 = encryptVaultData(payload, encryptionKey);

    // Mỗi lần mã hóa phải dùng IV ngẫu nhiên khác nhau -> ciphertext khác nhau
    expect(enc1.iv).not.toBe(enc2.iv);
    expect(enc1.encryptedPayload).not.toBe(enc2.encryptedPayload);

    // Giải mã chuẩn xác 100%
    const decrypted = decryptVaultData(
      enc1.encryptedPayload,
      enc1.iv,
      enc1.authTag,
      encryptionKey
    );
    expect(decrypted).toEqual(payload);

    // Sửa 1 ký tự authTag -> phải ném lỗi toàn vẹn GCM
    const tamperedTag =
      (enc1.authTag[0] === 'A' ? 'B' : 'A') + enc1.authTag.slice(1);
    expect(() =>
      decryptVaultData(enc1.encryptedPayload, enc1.iv, tamperedTag, encryptionKey)
    ).toThrow();
  });

  test('CSPRNG password generator honors length, ambiguous exclusion, and bank preset', () => {
    const strong = generateSecurePassword({
      ...DEFAULT_GENERATOR_OPTIONS,
      length: 24,
      excludeAmbiguous: true,
    });
    expect(strong).toHaveLength(24);
    expect(/[0Oo1lI]/.test(strong)).toBe(false);

    const bank = generateSecurePassword(BANKING_GENERATOR_OPTIONS);
    expect(bank.length).toBeGreaterThanOrEqual(12);
    expect(bank.length).toBeLessThanOrEqual(16);
    // Chỉ chứa ký tự chữ, số và bộ ký tự đặc biệt an toàn của ngân hàng (!@#$*_)
    expect(/^[A-Za-z0-9!@#$*_]+$/.test(bank)).toBe(true);
  });
});
