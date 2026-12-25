import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Switch,
} from 'react-native';
import {
  generateSecurePassword,
  PasswordGeneratorOptions,
  DEFAULT_GENERATOR_OPTIONS,
  BANKING_GENERATOR_OPTIONS,
} from '../crypto/generator';
import { copyToClipboardWithAutoClear } from '../utils/clipboardUtils';

interface PasswordGeneratorModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectPassword?: (password: string) => void;
}

export const PasswordGeneratorModal: React.FC<PasswordGeneratorModalProps> = ({
  visible,
  onClose,
  onSelectPassword,
}) => {
  const [options, setOptions] = useState<PasswordGeneratorOptions>(DEFAULT_GENERATOR_OPTIONS);
  const [generatedPassword, setGeneratedPassword] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const refreshPassword = (customOpts?: PasswordGeneratorOptions) => {
    const pass = generateSecurePassword(customOpts || options);
    setGeneratedPassword(pass);
    setCopied(false);
  };

  useEffect(() => {
    if (visible) {
      refreshPassword();
    }
  }, [visible]);

  const handleApplyBankingPreset = () => {
    setOptions(BANKING_GENERATOR_OPTIONS);
    refreshPassword(BANKING_GENERATOR_OPTIONS);
  };

  const handleApplyDefaultPreset = () => {
    setOptions(DEFAULT_GENERATOR_OPTIONS);
    refreshPassword(DEFAULT_GENERATOR_OPTIONS);
  };

  const handleCopy = () => {
    copyToClipboardWithAutoClear(
      generatedPassword,
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      undefined,
      45
    );
  };

  const handleUse = () => {
    if (onSelectPassword) {
      onSelectPassword(generatedPassword);
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Sinh Mật Khẩu Tự Động</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Hộp hiển thị mật khẩu đã sinh */}
          <View style={styles.passwordBox}>
            <Text style={styles.passwordText} selectable>
              {generatedPassword}
            </Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={() => refreshPassword()}>
              <Text style={styles.refreshIcon}>Tạo lại</Text>
            </TouchableOpacity>
          </View>

          {/* Độ mạnh & Entropy */}
          <View style={styles.strengthRow}>
            <Text style={styles.strengthBadge}>
              {options.bankPreset ? 'Chuẩn Ngân Hàng (16 ký tự)' : 'Độ bảo mật cao (> 100 bits)'}
            </Text>
          </View>

          {/* Tùy chọn Preset nhanh */}
          <View style={styles.presetRow}>
            <TouchableOpacity
              style={[styles.presetBtn, !options.bankPreset && styles.presetBtnActive]}
              onPress={handleApplyDefaultPreset}
            >
              <Text style={styles.presetBtnText}>Chuẩn Bảo Mật Cao</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.presetBtn, options.bankPreset && styles.presetBtnActive]}
              onPress={handleApplyBankingPreset}
            >
              <Text style={styles.presetBtnText}>Chuẩn Ngân Hàng</Text>
            </TouchableOpacity>
          </View>

          {/* Chọn độ dài */}
          <Text style={styles.sectionTitle}>Độ dài: {options.length} ký tự</Text>
          <View style={styles.lengthRow}>
            {[12, 16, 20, 24, 32].map((len) => (
              <TouchableOpacity
                key={len}
                style={[styles.lengthBtn, options.length === len && styles.lengthBtnActive]}
                onPress={() => {
                  const updated = { ...options, length: len };
                  setOptions(updated);
                  refreshPassword(updated);
                }}
              >
                <Text
                  style={[
                    styles.lengthBtnText,
                    options.length === len && styles.lengthBtnTextActive,
                  ]}
                >
                  {len}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Các công tắc */}
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Loại trừ ký tự dễ nhầm (0/O, 1/l, I)</Text>
            <Switch
              value={options.excludeAmbiguous}
              onValueChange={(val) => {
                const updated = { ...options, excludeAmbiguous: val };
                setOptions(updated);
                refreshPassword(updated);
              }}
              trackColor={{ false: '#334155', true: '#0EA5E9' }}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Ký tự đặc biệt (!@#$%^&*)</Text>
            <Switch
              value={options.includeSymbols}
              onValueChange={(val) => {
                const updated = { ...options, includeSymbols: val };
                setOptions(updated);
                refreshPassword(updated);
              }}
              trackColor={{ false: '#334155', true: '#0EA5E9' }}
            />
          </View>

          {/* Nút hành động */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopy}>
              <Text style={styles.copyBtnText}>{copied ? 'Đã chép (45s)' : 'Chép'}</Text>
            </TouchableOpacity>
            {onSelectPassword ? (
              <TouchableOpacity style={styles.useBtn} onPress={handleUse}>
                <Text style={styles.useBtnText}>Sử dụng</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  closeBtn: {
    color: '#94A3B8',
    fontSize: 20,
    padding: 4,
  },
  passwordBox: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 8,
  },
  passwordText: {
    color: '#38BDF8',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'monospace',
    flex: 1,
    marginRight: 8,
  },
  refreshBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  refreshIcon: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
  },
  strengthRow: {
    marginBottom: 16,
  },
  strengthBadge: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '500',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  presetBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
  },
  presetBtnActive: {
    borderColor: '#38BDF8',
    backgroundColor: '#0369A1',
  },
  presetBtnText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 10,
  },
  lengthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  lengthBtn: {
    width: 52,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  lengthBtnActive: {
    borderColor: '#38BDF8',
    backgroundColor: '#0284C7',
  },
  lengthBtnText: {
    color: '#94A3B8',
    fontWeight: '600',
  },
  lengthBtnTextActive: {
    color: '#F8FAFC',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchLabel: {
    color: '#CBD5E1',
    fontSize: 14,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 8,
  },
  copyBtn: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  copyBtnText: {
    color: '#F8FAFC',
    fontWeight: '600',
    fontSize: 15,
  },
  useBtn: {
    flex: 2,
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  useBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
});
