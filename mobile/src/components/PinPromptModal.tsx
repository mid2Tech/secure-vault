import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { unlockWithPin, unlockWithFaceId } from '../storage/secureEnclave';

interface PinPromptModalProps {
  visible: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinPromptModal: React.FC<PinPromptModalProps> = ({ visible, onSuccess, onClose }) => {
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleDigitPress = async (digit: string) => {
    if (pin.length >= 4) return;
    const newPin = pin + digit;
    setPin(newPin);
    setErrorMsg('');

    if (newPin.length === 4) {
      const key = await unlockWithPin(newPin);
      if (key) {
        setPin('');
        onSuccess();
        onClose();
      } else {
        setErrorMsg('Mã PIN không đúng');
        setTimeout(() => setPin(''), 400);
      }
    }
  };

  const handleDeletePress = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const handleCancel = () => {
    setPin('');
    setErrorMsg('');
    onClose();
  };

  const handleTryFaceIdAgain = async () => {
    try {
      const key = await unlockWithFaceId();
      if (key) {
        setPin('');
        onSuccess();
        onClose();
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Không thể quét Face ID');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialogBox}>
          <Text style={styles.title}>Xác thực bảo mật</Text>
          <Text style={styles.subtitle}>Quét Face ID hoặc nhập mã PIN 4 số</Text>

          {/* Nút bấm Face ID nhanh */}
          <TouchableOpacity style={styles.faceIdRetryBtn} onPress={handleTryFaceIdAgain} activeOpacity={0.7}>
            <Text style={styles.faceIdRetryText}>Quét lại Face ID</Text>
          </TouchableOpacity>

          {/* 4 Dấu chấm PIN */}
          <View style={styles.pinDotsContainer}>
            {[0, 1, 2, 3].map((index) => (
              <View
                key={index}
                style={[
                  styles.pinDot,
                  pin.length > index && styles.pinDotFilled,
                  errorMsg ? styles.pinDotError : null,
                ]}
              />
            ))}
          </View>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          {/* Bàn phím số gọn gàng */}
          <View style={styles.keypad}>
            {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']].map((row, rIdx) => (
              <View key={rIdx} style={styles.keypadRow}>
                {row.map((digit) => (
                  <TouchableOpacity
                    key={digit}
                    style={styles.keypadKey}
                    onPress={() => handleDigitPress(digit)}
                    activeOpacity={0.6}
                  >
                    <Text style={styles.keypadText}>{digit}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
            <View style={styles.keypadRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                <Text style={styles.cancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.keypadKey}
                onPress={() => handleDigitPress('0')}
                activeOpacity={0.6}
              >
                <Text style={styles.keypadText}>0</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.keypadKey}
                onPress={handleDeletePress}
                activeOpacity={0.6}
              >
                <Text style={styles.actionText}>⌫</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  dialogBox: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 16,
    textAlign: 'center',
  },
  faceIdRetryBtn: {
    backgroundColor: '#0F172A',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#38BDF8',
    marginBottom: 16,
  },
  faceIdRetryText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '600',
  },
  pinDotsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
  },
  pinDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#475569',
    backgroundColor: 'transparent',
  },
  pinDotFilled: {
    backgroundColor: '#38BDF8',
    borderColor: '#38BDF8',
  },
  pinDotError: {
    borderColor: '#EF4444',
    backgroundColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginBottom: 10,
  },
  keypad: {
    width: '100%',
    marginTop: 4,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  keypadKey: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  keypadText: {
    fontSize: 22,
    color: '#F8FAFC',
    fontWeight: '600',
  },
  cancelBtn: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
  },
  actionText: {
    fontSize: 20,
    color: '#94A3B8',
  },
});
