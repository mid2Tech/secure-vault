import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { DecryptedVaultItem, DecryptedVaultData, Category } from '../types/vault';
import { PasswordGeneratorModal } from './PasswordGeneratorModal';

interface AddEditModalProps {
  visible: boolean;
  itemToEdit: DecryptedVaultItem | null;
  categories: Category[];
  onClose: () => void;
  onSave: (data: DecryptedVaultData, metadata: { categoryId?: string; isFavorite?: boolean }) => void;
}

const FALLBACK_CATEGORIES: Category[] = [
  { id: 'cat-bank', name: 'Ngân hàng', icon: 'credit-card', color: '#34C759' },
  { id: 'cat-social', name: 'Mạng xã hội', icon: 'share-2', color: '#007AFF' },
  { id: 'cat-work', name: 'Email & Công việc', icon: 'mail', color: '#FF9500' },
  { id: 'cat-other', name: 'Khác', icon: 'folder', color: '#AF52DE' },
];

export const AddEditModal: React.FC<AddEditModalProps> = ({
  visible,
  itemToEdit,
  categories,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
  const [showGenerator, setShowGenerator] = useState<boolean>(false);

  const availableCategories = categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  useEffect(() => {
    if (itemToEdit) {
      setTitle(itemToEdit.data.title || '');
      setUsername(itemToEdit.data.username || '');
      setPassword(itemToEdit.data.password || '');
      setCategoryId(itemToEdit.categoryId || availableCategories[0]?.id);
    } else {
      setTitle('');
      setUsername('');
      setPassword('');
      setCategoryId(availableCategories[0]?.id);
    }
  }, [itemToEdit, visible, categories]);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tiêu đề tài khoản');
      return;
    }
    if (!password) {
      Alert.alert('Lỗi', 'Vui lòng nhập hoặc sinh mật khẩu');
      return;
    }

    onSave(
      { title: title.trim(), username: username.trim(), password },
      { categoryId, isFavorite: itemToEdit?.isFavorite }
    );
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {itemToEdit ? 'Sửa Mật Khẩu' : 'Thêm Mật Khẩu Mới'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
            {/* Chọn danh mục */}
            <Text style={styles.label}>Chọn danh mục *</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScroll}
            >
              {availableCategories.map((cat) => {
                const isSelected = categoryId === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                    onPress={() => setCategoryId(cat.id)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        isSelected && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Tiêu đề */}
            <Text style={styles.label}>Tiêu đề *</Text>
            <TextInput
              style={styles.input}
              placeholder="VD: Facebook, Google, Techcombank..."
              placeholderTextColor="#64748B"
              value={title}
              onChangeText={setTitle}
            />

            {/* Tên đăng nhập */}
            <Text style={styles.label}>Tên đăng nhập *</Text>
            <TextInput
              style={styles.input}
              placeholder="Email hoặc tên đăng nhập"
              placeholderTextColor="#64748B"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />

            {/* Mật khẩu */}
            <View style={styles.labelWithAction}>
              <Text style={styles.label}>Mật khẩu *</Text>
              <TouchableOpacity
                style={styles.generateBtn}
                onPress={() => setShowGenerator(true)}
              >
                <Text style={styles.generateBtnText}>Sinh mật khẩu</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.input, styles.mono]}
              placeholder="Nhập hoặc bấm 'Sinh mật khẩu'"
              placeholderTextColor="#64748B"
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
            />

            {/* Nút lưu */}
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>
                {itemToEdit ? 'Lưu Thay Đổi' : 'Lưu Mật Khẩu'}
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <PasswordGeneratorModal
            visible={showGenerator}
            onClose={() => setShowGenerator(false)}
            onSelectPassword={(newPass) => setPassword(newPass)}
          />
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
    maxHeight: '85%',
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
  form: {
    marginBottom: 16,
  },
  label: {
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 6,
    marginTop: 12,
  },
  categoryScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
  },
  categoryChipActive: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  categoryChipText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  labelWithAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 6,
  },
  generateBtn: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#0284C7',
  },
  generateBtnText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  mono: {
    fontFamily: 'monospace',
    color: '#38BDF8',
  },
  saveBtn: {
    backgroundColor: '#0284C7',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 26,
    marginBottom: 20,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
