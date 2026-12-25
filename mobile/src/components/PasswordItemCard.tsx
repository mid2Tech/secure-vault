import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { DecryptedVaultItem } from '../types/vault';
import { copyToClipboardWithAutoClear } from '../utils/clipboardUtils';
import { checkPasswordBreach } from '../crypto/hibp';
import { PinPromptModal } from './PinPromptModal';
import { ApiClient } from '../api/client';
import { unlockWithFaceId } from '../storage/secureEnclave';

interface PasswordItemCardProps {
  item: DecryptedVaultItem;
  onEdit: (item: DecryptedVaultItem) => void;
  onDelete: (item: DecryptedVaultItem) => void;
  onRotate: (item: DecryptedVaultItem) => void;
}

export const PasswordItemCard: React.FC<PasswordItemCardProps> = ({
  item,
  onEdit,
  onDelete,
  onRotate,
}) => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showPinPrompt, setShowPinPrompt] = useState<boolean>(false);
  const [copiedUser, setCopiedUser] = useState<boolean>(false);
  const [copiedPass, setCopiedPass] = useState<boolean>(false);
  const [sentToPC, setSentToPC] = useState<boolean>(false);
  const [breachInfo, setBreachInfo] = useState<{ checked: boolean; isPwned: boolean; count: number }>({
    checked: false,
    isPwned: false,
    count: 0,
  });

  const { data } = item;

  // Tự động ẩn mật khẩu sau 30 giây kể từ khi mở khóa xem
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (showPassword) {
      timer = setTimeout(() => {
        setShowPassword(false);
      }, 30000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [showPassword]);

  // Mở khóa xem mật khẩu: Ưu tiên Face ID trước, nếu không được mới nhập PIN
  const handleToggleLock = async () => {
    if (showPassword) {
      setShowPassword(false);
      return;
    }

    try {
      const key = await unlockWithFaceId();
      if (key) {
        setShowPassword(true);
      }
    } catch (e: any) {
      // Khi Face ID bị hủy hoặc không quét được, tự động chuyển sang bảng nhập mã PIN
      setShowPinPrompt(true);
    }
  };

  const handleCopyUser = () => {
    if (!data.username) return;
    copyToClipboardWithAutoClear(data.username, () => {
      setCopiedUser(true);
      setTimeout(() => setCopiedUser(false), 2000);
    });
  };

  const handleCopyPass = () => {
    if (!data.password) return;
    copyToClipboardWithAutoClear(
      data.password,
      () => {
        setCopiedPass(true);
        setTimeout(() => setCopiedPass(false), 2000);
      },
      undefined,
      45
    );
  };

  // Magic Universal Clipboard: Gửi thẳng mật khẩu từ iPhone sang Windows Clipboard
  const handleSendToPC = async () => {
    if (!data.password) return;
    try {
      await ApiClient.syncToPC(data.password);
      setSentToPC(true);
      setTimeout(() => setSentToPC(false), 3000);
      Alert.alert(
        'Đã gửi sang máy tính!',
        'Mật khẩu đã nạp vào Clipboard Windows. Bạn chỉ cần nhấn Ctrl + V ngay trên máy tính!'
      );
    } catch {
      Alert.alert('Chưa kết nối máy tính', 'Hãy đảm bảo bạn đang chạy .\\start-backend.ps1 trên máy tính.');
    }
  };

  const handleCheckBreach = async () => {
    const result = await checkPasswordBreach(data.password);
    setBreachInfo({ checked: true, isPwned: result.isPwned, count: result.breachCount });
    if (result.isPwned) {
      Alert.alert(
        'CẢNH BÁO BẢO MẬT',
        `Mật khẩu này đã từng bị rò rỉ ${result.breachCount} lần trên Dark Web! Bạn nên đổi mật khẩu này ngay.`
      );
    } else {
      Alert.alert('An Toàn', 'Mật khẩu chưa từng xuất hiện trong các vụ rò rỉ dữ liệu đã biết.');
    }
  };

  const lastRotated = new Date(item.lastRotatedAt || item.createdAt);
  const daysUsed = Math.floor((new Date().getTime() - lastRotated.getTime()) / (1000 * 3600 * 24));
  const period = item.rotationPeriodDays || 180;
  const daysLeft = period - daysUsed;
  const isExpired = daysUsed >= period;

  return (
    <View style={[styles.card, isExpired && styles.cardExpired]}>
      {/* Header của thẻ */}
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{data.title || 'Tài khoản'}</Text>
      </View>

      {/* Thông tin đăng nhập */}
      <View style={styles.credentialsContainer}>
        {/* Username */}
        <View style={styles.credRow}>
          <Text style={styles.credLabel}>Tên đăng nhập:</Text>
          <Text style={styles.credValue} numberOfLines={1}>
            {data.username || '(Trống)'}
          </Text>
          <TouchableOpacity style={styles.copyBtn} onPress={handleCopyUser}>
            <Text style={styles.copyBtnText}>{copiedUser ? 'Đã chép' : 'Chép'}</Text>
          </TouchableOpacity>
        </View>

        {/* Password */}
        <View style={styles.credRow}>
          <Text style={styles.credLabel}>Mật khẩu:</Text>
          <Text style={[styles.credValue, styles.mono]} numberOfLines={1}>
            {showPassword ? data.password : '••••••••••••••••'}
          </Text>
          {/* Biểu tượng ổ khóa: Bấm vào quét Face ID trước, fallback mã PIN */}
          <TouchableOpacity
            style={styles.eyeBtn}
            onPress={handleToggleLock}
            activeOpacity={0.7}
          >
            <Text style={styles.eyeIcon}>{showPassword ? '🔓' : '🔒'}</Text>
          </TouchableOpacity>

          {/* Nút Chép trên iPhone */}
          <TouchableOpacity style={styles.copyBtn} onPress={handleCopyPass}>
            <Text style={styles.copyBtnText}>{copiedPass ? 'Đã chép' : 'Chép'}</Text>
          </TouchableOpacity>

          {/* Nút Bắn sang máy tính (Universal Clipboard) */}
          <TouchableOpacity
            style={[styles.copyBtn, styles.sendPcBtn]}
            onPress={handleSendToPC}
            activeOpacity={0.7}
          >
            <Text style={[styles.copyBtnText, styles.sendPcText]}>
              {sentToPC ? '✓ Đã gửi' : 'Gửi PC'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Huy hiệu cảnh báo chu kỳ 6 tháng */}
      <View style={styles.rotationBadgeContainer}>
        {isExpired ? (
          <View style={styles.expiredBadge}>
            <Text style={styles.expiredText}>
              Đã dùng {daysUsed} ngày ({daysUsed - period} ngày quá hạn 6 tháng)
            </Text>
            <TouchableOpacity style={styles.rotateNowBtn} onPress={() => onRotate(item)}>
              <Text style={styles.rotateNowText}>Đổi ngay</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.validBadge}>
            <Text style={styles.validText}>
              Đã dùng {daysUsed} ngày (Còn {daysLeft} ngày trước khi cần đổi)
            </Text>
          </View>
        )}
      </View>

      {/* Cảnh báo rò rỉ Dark Web */}
      {breachInfo.checked && breachInfo.isPwned ? (
        <View style={styles.breachAlert}>
          <Text style={styles.breachAlertText}>
            Đã phát hiện rò rỉ {breachInfo.count} lần trên Dark Web!
          </Text>
        </View>
      ) : null}

      {/* Thanh công cụ chân thẻ */}
      <View style={styles.cardFooter}>
        <TouchableOpacity style={styles.footerActionBtn} onPress={handleCheckBreach}>
          <Text style={styles.footerActionText}>Quét Dark Web</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerActionBtn} onPress={() => onEdit(item)}>
          <Text style={styles.footerActionText}>Chỉnh sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerActionBtnDanger} onPress={() => onDelete(item)}>
          <Text style={styles.footerActionTextDanger}>Xóa</Text>
        </TouchableOpacity>
      </View>

      {/* Modal nhập mã PIN khi Face ID bị hủy hoặc cần nhập thủ công */}
      <PinPromptModal
        visible={showPinPrompt}
        onSuccess={() => setShowPassword(true)}
        onClose={() => setShowPinPrompt(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardExpired: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  cardHeader: {
    marginBottom: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  credentialsContainer: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 10,
    gap: 8,
    marginBottom: 10,
  },
  credRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  credLabel: {
    width: 90,
    fontSize: 12,
    color: '#64748B',
  },
  credValue: {
    flex: 1,
    fontSize: 13,
    color: '#E2E8F0',
    marginRight: 4,
  },
  mono: {
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  eyeBtn: {
    padding: 4,
    marginRight: 4,
  },
  eyeIcon: {
    fontSize: 17,
  },
  copyBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
    marginLeft: 4,
  },
  copyBtnText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '600',
  },
  sendPcBtn: {
    borderColor: '#0284C7',
    backgroundColor: '#0369A1',
  },
  sendPcText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  rotationBadgeContainer: {
    marginBottom: 10,
  },
  expiredBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 8,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  expiredText: {
    color: '#F87171',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  rotateNowBtn: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 6,
  },
  rotateNowText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  validBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 8,
    padding: 6,
  },
  validText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '500',
  },
  breachAlert: {
    backgroundColor: 'rgba(220, 38, 38, 0.2)',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  breachAlertText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '700',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 10,
  },
  footerActionBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  footerActionText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  footerActionBtnDanger: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  footerActionTextDanger: {
    color: '#EF4444',
    fontSize: 12,
  },
});
