import { sha1 } from '@noble/hashes/sha1';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils';

export interface BreachCheckResult {
  isPwned: boolean;
  breachCount: number;
}

/**
 * Kiểm tra rò rỉ Dark Web qua HaveIBeenPwned API với chuẩn k-Anonymity
 * An toàn 100%: Chỉ gửi 5 ký tự đầu của SHA-1 hash.
 */
export async function checkPasswordBreach(password: string): Promise<BreachCheckResult> {
  try {
    // 1. Tính SHA-1 hash của mật khẩu
    const passwordBytes = utf8ToBytes(password);
    const hashHex = bytesToHex(sha1(passwordBytes)).toUpperCase();

    // 2. Tách 5 ký tự đầu (Prefix) và 35 ký tự còn lại (Suffix)
    const prefix = hashHex.slice(0, 5);
    const suffix = hashHex.slice(5);

    // 3. Gọi API HaveIBeenPwned chỉ với 5 ký tự đầu
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        'Add-Padding': 'true', // Bảo vệ chống phân tích độ dài gói tin
      },
    });

    if (!response.ok) {
      return { isPwned: false, breachCount: 0 };
    }

    const text = await response.text();
    const lines = text.split('\n');

    for (const line of lines) {
      const [itemSuffix, countStr] = line.trim().split(':');
      if (itemSuffix === suffix) {
        return {
          isPwned: true,
          breachCount: parseInt(countStr, 10) || 1,
        };
      }
    }

    return { isPwned: false, breachCount: 0 };
  } catch (error) {
    console.warn('Không thể kết nối đến HaveIBeenPwned API:', error);
    return { isPwned: false, breachCount: 0 };
  }
}

