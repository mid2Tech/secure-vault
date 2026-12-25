import Clipboard from '@react-native-clipboard/clipboard';

let clearClipboardTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Copy dữ liệu vào bộ nhớ tạm của iPhone và tự động xóa sau 45 giây
 * Bảo vệ chống đọc lén từ các ứng dụng độc hại khác
 */
export async function copyToClipboardWithAutoClear(
  text: string,
  onCopied?: () => void,
  onCleared?: () => void,
  seconds: number = 45
): Promise<void> {
  // Hủy bộ đếm giờ xóa clipboard cũ nếu đang chạy
  if (clearClipboardTimer) {
    clearTimeout(clearClipboardTimer);
    clearClipboardTimer = null;
  }

  Clipboard.setString(text);
  if (onCopied) onCopied();

  clearClipboardTimer = setTimeout(async () => {
    try {
      // Kiểm tra nếu nội dung clipboard hiện tại vẫn là chuỗi vừa copy thì mới xóa
      const current = await Clipboard.getString();
      if (current === text) {
        Clipboard.setString('');
        if (onCleared) onCleared();
      }
    } catch {
      // Bỏ qua nếu hệ điều hành hạn chế đọc clipboard ở nền
    } finally {
      clearClipboardTimer = null;
    }
  }, seconds * 1000);
}

