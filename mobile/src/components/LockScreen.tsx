import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { unlockWithFaceId, unlockWithPin } from '../storage/secureEnclave';

interface LockScreenProps {
  onUnlocked: (key: Uint8Array) => void;
  onUseMasterPassword: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlocked, onUseMasterPassword }) => {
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
        onUnlocked(key);
      } else {
        setErrorMsg('Mã PIN không đúng, vui lòng thử lại');
        setTimeout(() => setPin(''), 500);
      }
    }
  };

  const handleDeletePress = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const handleFaceIdPress = async () => {
    try {
      const key = await unlockWithFaceId();
      if (key) {
        onUnlocked(key);
      }
    } catch (e: any) {
      if (e.message && e.message !== 'Đã hủy Face ID') {
        Alert.alert('Face ID', e.message);
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Secure Vault</Text>
        <Text style={styles.subtitle}>Mở khóa bằng Face ID hoặc mã PIN 4 số</Text>
      </View>

      {/* 4 Dấu chấm mã PIN */}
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

      {/* Nút bấm Face ID */}
      <TouchableOpacity style={styles.faceIdButton} onPress={handleFaceIdPress} activeOpacity={0.7}>
        <Text style={styles.faceIdText}>Mở bằng Face ID</Text>
      </TouchableOpacity>

      {/* Bàn phím số */}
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
          <TouchableOpacity style={styles.keypadKeyEmpty} />
          <TouchableOpacity
            style={styles.keypadKey}
            onPress={() => handleDigitPress('0')}
            activeOpacity={0.6}
          >
            <Text style={styles.keypadText}>0</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.keypadKeyAction}
            onPress={handleDeletePress}
            activeOpacity={0.6}
          >
            <Text style={styles.keypadActionText}>⌫</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.masterPassLink} onPress={onUseMasterPassword}>
        <Text style={styles.masterPassText}>Dùng Master Password</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 36,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 6,
    textAlign: 'center',
  },
  pinDotsContainer: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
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
    fontSize: 13,
    marginBottom: 16,
  },
  faceIdButton: {
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    paddingHorizontal: 26,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#38BDF8',
    marginBottom: 28,
  },
  faceIdText: {
    color: '#38BDF8',
    fontSize: 15,
    fontWeight: '600',
  },
  keypad: {
    width: '100%',
    maxWidth: 280,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  keypadKey: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keypadKeyEmpty: {
    width: 68,
    height: 68,
  },
  keypadKeyAction: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keypadText: {
    fontSize: 26,
    color: '#F8FAFC',
    fontWeight: '500',
  },
  keypadActionText: {
    fontSize: 24,
    color: '#94A3B8',
  },
  masterPassLink: {
    marginTop: 24,
    padding: 8,
  },
  masterPassText: {
    color: '#64748B',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
