import * as Keychain from 'react-native-keychain';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex, utf8ToBytes, hexToBytes } from '@noble/hashes/utils';

const SERVICE_BIOMETRIC_KEY = 'com.securevault.biometric.key';
const SERVICE_PIN_VAULT = 'com.securevault.pin.vault';

/**
 * Kiểm tra thiết bị có hỗ trợ Face ID / Touch ID hay không (Native Keychain)
 */
export async function checkBiometricSupport(): Promise<{
  hasHardware: boolean;
  isEnrolled: boolean;
  biometryType: string;
}> {
  const supported = await Keychain.getSupportedBiometryType();

  if (!supported) {
    return { hasHardware: false, isEnrolled: false, biometryType: 'None' };
  }

  let biometryType = 'Biometrics';
  if (supported === Keychain.BIOMETRY_TYPE.FACE_ID || supported === Keychain.BIOMETRY_TYPE.FACE) {
    biometryType = 'Face ID';
  } else if (
    supported === Keychain.BIOMETRY_TYPE.TOUCH_ID ||
    supported === Keychain.BIOMETRY_TYPE.FINGERPRINT
  ) {
    biometryType = 'Touch ID';
  }

  return { hasHardware: true, isEnrolled: true, biometryType };
}

/**
 * Thiết lập lưu trữ khóa giải mã trong iOS Keychain / Secure Enclave
 * - Bản 1: Bảo vệ trực tiếp bằng Face ID (BIOMETRY_CURRENT_SET, không nhảy sang mật khẩu máy)
 * - Bản 2: Lưu kèm SHA-256 hash của mã PIN 4 số dự phòng (chỉ trên thiết bị này, không sync iCloud)
 */
export async function setupDeviceSecurity(
  encryptionKeyHex: string,
  pin: string
): Promise<void> {
  const pinHash = bytesToHex(sha256(utf8ToBytes(pin)));

  // 1. Lưu khóa cho cơ chế mở khóa bằng mã PIN 4 số (không đồng bộ iCloud)
  await Keychain.setGenericPassword(pinHash, encryptionKeyHex, {
    service: SERVICE_PIN_VAULT,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    cloudSync: false,
  });

  // 2. Lưu khóa bảo vệ bằng sinh trắc học (Face ID) nếu thiết bị hỗ trợ
  const biometry = await Keychain.getSupportedBiometryType();
  if (biometry) {
    try {
      await Keychain.resetGenericPassword({ service: SERVICE_BIOMETRIC_KEY });
      await Keychain.setGenericPassword('vault_master_key', encryptionKeyHex, {
        service: SERVICE_BIOMETRIC_KEY,
        accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_CURRENT_SET,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        cloudSync: false,
      });
    } catch {
      // Thiết bị không có hoặc từ chối quyền Face ID -> vẫn giữ mở khóa bằng mã PIN 4 số
    }
  }
}

/**
 * Mở khóa bằng Face ID trực tiếp qua iOS Keychain (không fallback sang Apple Passcode)
 */
export async function unlockWithFaceId(): Promise<Uint8Array> {
  const biometry = await Keychain.getSupportedBiometryType();
  if (!biometry) {
    throw new Error('Thiết bị này chưa bật Face ID / Sinh trắc học');
  }

  try {
    const credentials = await Keychain.getGenericPassword({
      service: SERVICE_BIOMETRIC_KEY,
      authenticationPrompt: {
        title: 'Xác thực Face ID để mở khóa Secure Vault',
        cancel: 'Dùng mã PIN',
      },
    });

    if (!credentials || !credentials.password) {
      throw new Error('Chưa lưu khóa Face ID. Vui lòng nhập mã PIN để mở khóa');
    }

    return hexToBytes(credentials.password);
  } catch (err: any) {
    const msg = String(err?.message || '');
    if (
      msg.toLowerCase().includes('cancel') ||
      msg.includes('-128') ||
      msg.includes('user canceled')
    ) {
      throw new Error('Đã hủy Face ID');
    }
    throw new Error('Không nhận diện được khuôn mặt');
  }
}

/**
 * Mở khóa bằng mã PIN 4 số dự phòng (so khớp SHA-256 hash lưu trong Keychain)
 */
export async function unlockWithPin(pin: string): Promise<Uint8Array | null> {
  const credentials = await Keychain.getGenericPassword({
    service: SERVICE_PIN_VAULT,
  });

  if (!credentials) {
    return null;
  }

  const inputPinHash = bytesToHex(sha256(utf8ToBytes(pin)));
  if (inputPinHash === credentials.username && credentials.password) {
    return hexToBytes(credentials.password);
  }

  return null;
}

/**
 * Xóa sạch toàn bộ khóa trong Keychain khi Đăng xuất
 */
export async function clearDeviceSecurity(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE_BIOMETRIC_KEY });
  await Keychain.resetGenericPassword({ service: SERVICE_PIN_VAULT });
}
