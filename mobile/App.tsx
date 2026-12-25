import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DecryptedVaultItem, DecryptedVaultData, Category, AuthSession } from './src/types/vault';
import { deriveVaultKeys, generateRandomSalt } from './src/crypto/kdf';
import { encryptVaultData, decryptVaultData } from './src/crypto/cipher';
import { LockScreen } from './src/components/LockScreen';
import { PasswordItemCard } from './src/components/PasswordItemCard';
import { AddEditModal } from './src/components/AddEditModal';
import { PasswordGeneratorModal } from './src/components/PasswordGeneratorModal';
import {
  saveLocalVault,
  getLocalVault,
  saveAuthSession,
  getAuthSession,
  clearLocalData,
  saveApiBaseUrl,
  getSavedApiBaseUrl,
} from './src/storage/localVault';
import { setupDeviceSecurity, clearDeviceSecurity } from './src/storage/secureEnclave';
import { ApiClient, DEFAULT_API_BASE_URL, setApiBaseUrl, setAuthToken } from './src/api/client';

export default function App() {
  const [loading, setLoading] = useState<boolean>(true);
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [encryptionKey, setEncryptionKey] = useState<Uint8Array | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(true);

  // Dữ liệu Vault
  const [vaultItems, setVaultItems] = useState<DecryptedVaultItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');

  // Trạng thái Modals
  const [isAddEditVisible, setIsAddEditVisible] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<DecryptedVaultItem | null>(null);
  const [isGeneratorVisible, setIsGeneratorVisible] = useState<boolean>(false);

  // Màn hình khởi tạo tài khoản
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [emailInput, setEmailInput] = useState<string>('');
  const [masterPassInput, setMasterPassInput] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('1234');
  const [serverUrlInput, setServerUrlInput] = useState<string>(DEFAULT_API_BASE_URL);
  const [showServerConfig, setShowServerConfig] = useState<boolean>(false);

  useEffect(() => {
    async function initApp() {
      try {
        const savedUrl = await getSavedApiBaseUrl();
        if (savedUrl) {
          setApiBaseUrl(savedUrl);
          setServerUrlInput(savedUrl);
        }

        const session = await getAuthSession();
        if (session) {
          setAuthSession(session);
          setAuthToken(session.token);
          setIsLocked(true);
        } else {
          setIsLocked(false);
        }
      } catch (e) {
        console.error('Lỗi khởi động app:', e);
      } finally {
        setLoading(false);
      }
    }
    initApp();
  }, []);

  const handleUnlocked = async (key: Uint8Array) => {
    setEncryptionKey(key);
    setIsLocked(false);
    await loadAndDecryptVault(key);
  };

  const loadAndDecryptVault = async (key: Uint8Array) => {
    try {
      setLoading(true);
      let encryptedList = [];
      try {
        encryptedList = await ApiClient.getVault();
        await saveLocalVault(encryptedList);
      } catch {
        encryptedList = await getLocalVault();
      }

      const decryptedList: DecryptedVaultItem[] = [];
      for (const item of encryptedList) {
        try {
          const decryptedData = decryptVaultData(item.encryptedPayload, item.iv, item.authTag, key);
          decryptedList.push({
            ...item,
            data: decryptedData,
          });
        } catch (decryptErr) {
          console.warn('Không thể giải mã mục:', item.id, decryptErr);
        }
      }

      setVaultItems(decryptedList);

      try {
        const cats = await ApiClient.getCategories();
        setCategories(cats);
      } catch {}
    } catch (e) {
      Alert.alert('Thông báo', 'Không thể nạp dữ liệu kho mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async () => {
    if (!emailInput.trim() || !masterPassInput) {
      Alert.alert('Lỗi', 'Vui lòng nhập Tên tài khoản và Master Password');
      return;
    }

    if (serverUrlInput.trim()) {
      setApiBaseUrl(serverUrlInput.trim());
      await saveApiBaseUrl(serverUrlInput.trim());
    }

    try {
      setLoading(true);
      if (authMode === 'REGISTER') {
        const salt = generateRandomSalt();
        const keys = await deriveVaultKeys(masterPassInput, salt);
        const res = await ApiClient.register(emailInput.trim(), keys.authHash, salt);

        await setupDeviceSecurity(keys.encryptionKeyHex, pinInput || '1234');
        const session: AuthSession = {
          token: res.token,
          userId: res.userId,
          email: res.email,
          salt: res.salt,
          iterations: res.iterations,
        };
        await saveAuthSession(session);
        setAuthSession(session);
        setAuthToken(res.token);
        setEncryptionKey(keys.encryptionKey);
        await loadAndDecryptVault(keys.encryptionKey);
      } else {
        const pre = await ApiClient.preLogin(emailInput.trim());
        const keys = await deriveVaultKeys(masterPassInput, pre.salt, pre.iterations);
        const res = await ApiClient.login(emailInput.trim(), keys.authHash);

        await setupDeviceSecurity(keys.encryptionKeyHex, pinInput || '1234');
        const session: AuthSession = {
          token: res.token,
          userId: res.userId,
          email: res.email,
          salt: pre.salt,
          iterations: pre.iterations,
        };
        await saveAuthSession(session);
        setAuthSession(session);
        setAuthToken(res.token);
        setEncryptionKey(keys.encryptionKey);
        await loadAndDecryptVault(keys.encryptionKey);
      }
    } catch (err: any) {
      Alert.alert('Lỗi xác thực', err.message || 'Không thể đăng nhập');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async (
    data: DecryptedVaultData,
    metadata: { categoryId?: string; isFavorite?: boolean }
  ) => {
    if (!encryptionKey) return;

    try {
      setLoading(true);
      const encrypted = encryptVaultData(data, encryptionKey);

      if (editingItem) {
        const updated = await ApiClient.updateVaultItem(editingItem.id, {
          encryptedPayload: encrypted.encryptedPayload,
          iv: encrypted.iv,
          authTag: encrypted.authTag,
          categoryId: metadata.categoryId,
          isFavorite: metadata.isFavorite,
        });

        setVaultItems((prev) =>
          prev.map((i) => (i.id === editingItem.id ? { ...updated, data } : i))
        );
      } else {
        const created = await ApiClient.createVaultItem({
          type: 'LOGIN',
          encryptedPayload: encrypted.encryptedPayload,
          iv: encrypted.iv,
          authTag: encrypted.authTag,
          categoryId: metadata.categoryId,
          isFavorite: metadata.isFavorite,
        });

        setVaultItems((prev) => [{ ...created, data }, ...prev]);
      }
    } catch (e: any) {
      Alert.alert('Lỗi', e.message || 'Không thể lưu mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const handleRotatePassword = async (item: DecryptedVaultItem) => {
    setEditingItem(item);
    setIsAddEditVisible(true);
  };

  const handleDeleteItem = async (item: DecryptedVaultItem) => {
    Alert.alert('Xác nhận xóa', `Bạn có chắc muốn xóa mật khẩu '${item.data.title}'?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa vĩnh viễn',
        style: 'destructive',
        onPress: async () => {
          try {
            await ApiClient.deleteVaultItem(item.id);
            setVaultItems((prev) => prev.filter((i) => i.id !== item.id));
          } catch (e: any) {
            Alert.alert('Lỗi', e.message || 'Không thể xóa');
          }
        },
      },
    ]);
  };

  const handleLogout = async () => {
    Alert.alert('Đăng xuất', 'Khóa kho mật khẩu và đăng xuất khỏi thiết bị?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đồng ý',
        style: 'destructive',
        onPress: async () => {
          await clearLocalData();
          await clearDeviceSecurity();
          setAuthSession(null);
          setEncryptionKey(null);
          setVaultItems([]);
          setIsLocked(false);
        },
      },
    ]);
  };

  const filteredItems = useMemo(() => {
    return vaultItems.filter((item) => {
      const matchesSearch =
        searchQuery === '' ||
        item.data.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.data.username.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (selectedFilter === 'ALL') return true;
      if (selectedFilter === 'EXPIRED') {
        const lastRotated = new Date(item.lastRotatedAt || item.createdAt);
        const daysUsed = Math.floor((new Date().getTime() - lastRotated.getTime()) / (1000 * 3600 * 24));
        return daysUsed >= (item.rotationPeriodDays || 180);
      }
      return item.categoryId === selectedFilter;
    });
  }, [vaultItems, searchQuery, selectedFilter]);

  const expiredCount = useMemo(() => {
    return vaultItems.filter((item) => {
      const lastRotated = new Date(item.lastRotatedAt || item.createdAt);
      const daysUsed = Math.floor((new Date().getTime() - lastRotated.getTime()) / (1000 * 3600 * 24));
      return daysUsed >= (item.rotationPeriodDays || 180);
    }).length;
  }, [vaultItems]);

  if (isLocked) {
    return (
      <SafeAreaProvider>
        <LockScreen
          onUnlocked={handleUnlocked}
          onUseMasterPassword={() => {
            setIsLocked(false);
          }}
        />
      </SafeAreaProvider>
    );
  }

  if (!authSession) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.authContainer}>
        <StatusBar barStyle="light-content" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.authInner}
        >
          <View style={styles.authHeader}>
            <Text style={styles.authTitle}>Secure Vault</Text>
            <Text style={styles.authSubtitle}>
              Quản lý mật khẩu mã hóa đầu-cuối
            </Text>
          </View>

          <View style={styles.authTabs}>
            <TouchableOpacity
              style={[styles.authTab, authMode === 'LOGIN' && styles.authTabActive]}
              onPress={() => setAuthMode('LOGIN')}
            >
              <Text style={styles.authTabText}>Đăng Nhập</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.authTab, authMode === 'REGISTER' && styles.authTabActive]}
              onPress={() => setAuthMode('REGISTER')}
            >
              <Text style={styles.authTabText}>Đăng Ký Mới</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.authForm}>
            <Text style={styles.inputLabel}>Tài khoản hoặc Email</Text>
            <TextInput
              style={styles.textInput}
              placeholder="VD: nhat hoặc email..."
              placeholderTextColor="#64748B"
              value={emailInput}
              onChangeText={setEmailInput}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.inputLabel}>Master Password</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Mật khẩu chính"
              placeholderTextColor="#64748B"
              value={masterPassInput}
              onChangeText={setMasterPassInput}
              secureTextEntry
            />

            <Text style={styles.inputLabel}>Mã PIN 4 số</Text>
            <TextInput
              style={styles.textInput}
              placeholder="1234"
              placeholderTextColor="#64748B"
              value={pinInput}
              onChangeText={setPinInput}
              keyboardType="numeric"
              maxLength={4}
            />

            <TouchableOpacity style={styles.authSubmitBtn} onPress={handleAuthSubmit}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.authSubmitText}>
                  {authMode === 'REGISTER' ? 'Tạo Tài Khoản' : 'Mở Khóa'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serverConfigToggle}
              onPress={() => setShowServerConfig((prev) => !prev)}
            >
              <Text style={styles.serverConfigToggleText}>
                {showServerConfig ? 'Ẩn cấu hình Server' : 'Đổi địa chỉ Server (IP / Cloud)'}
              </Text>
            </TouchableOpacity>

            {showServerConfig ? (
              <View style={styles.serverConfigBox}>
                <Text style={styles.inputLabel}>Địa chỉ API Backend</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="http://10.10.133.195:8080/api"
                  placeholderTextColor="#64748B"
                  value={serverUrlInput}
                  onChangeText={setServerUrlInput}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Top App Bar */}
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Secure Vault</Text>

        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={styles.textActionBtn}
            onPress={() => setIsGeneratorVisible(true)}
          >
            <Text style={styles.textActionLabel}>Tạo pass</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.textActionBtn} onPress={handleLogout}>
            <Text style={styles.textActionLabel}>Khóa</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Thanh tìm kiếm */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm tài khoản..."
          placeholderTextColor="#64748B"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Thanh Banner cảnh báo nếu có mật khẩu quá 6 tháng */}
      {expiredCount > 0 ? (
        <TouchableOpacity
          style={styles.alertBanner}
          onPress={() => setSelectedFilter('EXPIRED')}
          activeOpacity={0.8}
        >
          <Text style={styles.alertBannerText}>
            Có {expiredCount} mật khẩu đã quá 6 tháng cần thay đổi
          </Text>
        </TouchableOpacity>
      ) : null}

      {/* Thanh Tabs phân loại có thể cuộn ngang mượt mà */}
      <View style={styles.filterTabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabsScroll}
        >
          <TouchableOpacity
            style={[styles.filterTab, selectedFilter === 'ALL' && styles.filterTabActive]}
            onPress={() => setSelectedFilter('ALL')}
          >
            <Text style={[styles.filterTabText, selectedFilter === 'ALL' && styles.filterTabTextActive]}>
              Tất cả ({vaultItems.length})
            </Text>
          </TouchableOpacity>

          {expiredCount > 0 ? (
            <TouchableOpacity
              style={[styles.filterTab, selectedFilter === 'EXPIRED' && styles.filterTabDangerActive]}
              onPress={() => setSelectedFilter('EXPIRED')}
            >
              <Text style={[styles.filterTabText, styles.dangerText]}>
                Cần đổi ({expiredCount})
              </Text>
            </TouchableOpacity>
          ) : null}

          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.filterTab, selectedFilter === cat.id && styles.filterTabActive]}
              onPress={() => setSelectedFilter(cat.id)}
            >
              <Text style={[styles.filterTabText, selectedFilter === cat.id && styles.filterTabTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Danh sách mật khẩu */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#38BDF8" />
          <Text style={styles.loadingText}>Đang xử lý...</Text>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.centerBox}>
          <Text style={styles.emptyTitle}>Chưa có mật khẩu nào</Text>
          <Text style={styles.emptySubtitle}>Bấm nút (+) bên dưới để thêm tài khoản mới</Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PasswordItemCard
              item={item}
              onEdit={(it) => {
                setEditingItem(it);
                setIsAddEditVisible(true);
              }}
              onDelete={handleDeleteItem}
              onRotate={handleRotatePassword}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Nút bấm Floating Action Button (+) */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setEditingItem(null);
          setIsAddEditVisible(true);
        }}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal Thêm / Sửa mật khẩu */}
      <AddEditModal
        visible={isAddEditVisible}
        itemToEdit={editingItem}
        categories={categories}
        onClose={() => setIsAddEditVisible(false)}
        onSave={handleSaveItem}
      />

      {/* Modal Sinh mật khẩu */}
      <PasswordGeneratorModal
        visible={isGeneratorVisible}
        onClose={() => setIsGeneratorVisible(false)}
      />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  authContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  authInner: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  authTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  authSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 6,
    textAlign: 'center',
  },
  authTabs: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  authTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  authTabActive: {
    backgroundColor: '#0284C7',
  },
  authTabText: {
    color: '#F8FAFC',
    fontWeight: '600',
    fontSize: 14,
  },
  authForm: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  inputLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginBottom: 6,
    marginTop: 10,
  },
  textInput: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  authSubmitBtn: {
    backgroundColor: '#0284C7',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
  },
  authSubmitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  serverConfigToggle: {
    marginTop: 14,
    alignItems: 'center',
  },
  serverConfigToggleText: {
    color: '#64748B',
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  serverConfigBox: {
    marginTop: 6,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  topBarTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
  topBarActions: {
    flexDirection: 'row',
    gap: 10,
  },
  textActionBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  textActionLabel: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchInput: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#F8FAFC',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  alertBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  alertBannerText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  filterTabsWrapper: {
    paddingVertical: 10,
  },
  filterTabsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterTabActive: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  filterTabDangerActive: {
    backgroundColor: '#EF4444',
    borderColor: '#F87171',
  },
  filterTabText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  dangerText: {
    color: '#F87171',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 90,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    color: '#94A3B8',
    marginTop: 12,
    fontSize: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 34,
    fontWeight: '300',
  },
});
