// CSPRNG Password Generator with Ambiguous Filter & Bank Presets

export interface PasswordGeneratorOptions {
  length: number;              // Độ dài mong muốn (12 - 64)
  includeUpper: boolean;       // Chữ hoa A-Z
  includeLower: boolean;       // Chữ thường a-z
  includeDigits: boolean;      // Chữ số 0-9
  includeSymbols: boolean;     // Ký tự đặc biệt
  excludeAmbiguous: boolean;   // Loại trừ ký tự dễ nhầm: 0, O, o, 1, l, I, |
  bankPreset?: boolean;        // Chế độ tương thích chuẩn bảo mật ngân hàng
}

export const DEFAULT_GENERATOR_OPTIONS: PasswordGeneratorOptions = {
  length: 20,
  includeUpper: true,
  includeLower: true,
  includeDigits: true,
  includeSymbols: true,
  excludeAmbiguous: true,
  bankPreset: false,
};

export const BANKING_GENERATOR_OPTIONS: PasswordGeneratorOptions = {
  length: 16,
  includeUpper: true,
  includeLower: true,
  includeDigits: true,
  includeSymbols: true,
  excludeAmbiguous: true,
  bankPreset: true,
};

/**
 * Lấy mảng byte ngẫu nhiên an toàn mật mã từ phần cứng (CSPRNG)
 * Tuyệt đối không fallback sang Math.random()
 */
function getSecureRandomBytes(length: number): Uint8Array {
  if (typeof crypto === 'undefined' || typeof crypto.getRandomValues !== 'function') {
    throw new Error('CSPRNG không khả dụng: thiếu crypto.getRandomValues');
  }
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

/**
 * Sinh số nguyên ngẫu nhiên trong khoảng [0, maxExclusive) bằng Rejection Sampling
 * Loại trừ hoàn toàn Modulo Bias
 */
function getSecureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const maxValidRange = Math.floor(256 / maxExclusive) * maxExclusive;
  while (true) {
    const randomByte = getSecureRandomBytes(1)[0];
    if (randomByte < maxValidRange) {
      return randomByte % maxExclusive;
    }
  }
}

export function generateSecurePassword(options: PasswordGeneratorOptions = DEFAULT_GENERATOR_OPTIONS): string {
  let uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Đã lọc 0, O, I, L nếu excludeAmbiguous
  let lowercase = 'abcdefghijkmnopqrstuvwxyz';
  let digits = '23456789';
  let symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (!options.excludeAmbiguous) {
    uppercase += 'O';
    lowercase += 'lo';
    digits += '01';
  }

  // Nếu chọn chế độ Ngân hàng (Bank Preset): giới hạn độ dài 12-16 và dùng bộ ký tự an toàn
  let targetLength = options.length;
  if (options.bankPreset) {
    targetLength = Math.min(Math.max(options.length, 12), 16);
    symbols = '!@#$*_';
  }

  let pool = '';
  const guaranteedChars: string[] = [];

  function pickRandomFrom(charset: string): string {
    return charset[getSecureRandomInt(charset.length)];
  }

  if (options.includeUpper) { pool += uppercase; guaranteedChars.push(pickRandomFrom(uppercase)); }
  if (options.includeLower) { pool += lowercase; guaranteedChars.push(pickRandomFrom(lowercase)); }
  if (options.includeDigits) { pool += digits; guaranteedChars.push(pickRandomFrom(digits)); }
  if (options.includeSymbols) { pool += symbols; guaranteedChars.push(pickRandomFrom(symbols)); }

  if (pool.length === 0) {
    pool = lowercase + digits;
  }

  // Sinh các ký tự còn lại với Rejection Sampling để triệt tiêu Modulo Bias
  const result: string[] = [...guaranteedChars];
  while (result.length < targetLength) {
    result.push(pool[getSecureRandomInt(pool.length)]);
  }

  // Trộn đều kết quả bằng Fisher-Yates Shuffle với CSPRNG (không modulo bias)
  for (let i = result.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }

  return result.join('');
}

