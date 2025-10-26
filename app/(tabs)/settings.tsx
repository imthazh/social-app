import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { badgeService } from '../../services/badgeService';
import { useRouter } from 'expo-router';

type ThemeMode = 'light' | 'dark' | 'auto';

export default function SettingsScreen() {
  const { colors, themeMode, setThemeMode } = useTheme();
  const { signOut, user } = useAuth();
  const router = useRouter();

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [badgeModalVisible, setBadgeModalVisible] = useState(false);
  const [badgeType, setBadgeType] = useState<'organization' | 'individual'>(
    'individual'
  );
  const [badgeMessage, setBadgeMessage] = useState('');

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    const { error } = await authService.updatePassword(newPassword);

    if (error) {
      Alert.alert('Lỗi', error);
    } else {
      Alert.alert('Thành công', 'Mật khẩu đã được cập nhật');
      setPasswordModalVisible(false);
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleBadgeRequest = async () => {
    if (!badgeMessage.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập lý do yêu cầu badge');
      return;
    }

    if (!user) return;

    const { error } = await badgeService.requestBadge(
      user.id,
      badgeType,
      badgeMessage
    );

    if (error) {
      Alert.alert('Lỗi', error);
    } else {
      Alert.alert(
        'Thành công',
        'Yêu cầu xác nhận badge đã được gửi. Chúng tôi sẽ phản hồi qua email sớm nhất.'
      );
      setBadgeModalVisible(false);
      setBadgeMessage('');
    }
  };

  const handleSignOut = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    section: {
      marginTop: 20,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: 'bold',
      color: colors.textSecondary,
      paddingHorizontal: 15,
      paddingTop: 15,
      paddingBottom: 8,
      textTransform: 'uppercase',
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    settingItemLast: {
      borderBottomWidth: 0,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    settingIcon: {
      fontSize: 20,
      marginRight: 12,
    },
    settingText: {
      fontSize: 16,
      color: colors.text,
    },
    picker: {
      flex: 1,
      color: colors.text,
    },
    dangerText: {
      color: colors.error,
    },
    modalContainer: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 20,
    },
    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: colors.text,
      marginBottom: 15,
    },
    multilineInput: {
      height: 150,
      textAlignVertical: 'top',
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 20,
    },
    modalButton: {
      flex: 1,
      padding: 15,
      borderRadius: 10,
      alignItems: 'center',
      marginHorizontal: 5,
    },
    cancelButton: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    saveButton: {
      backgroundColor: colors.primary,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: 'bold',
    },
    cancelButtonText: {
      color: colors.text,
    },
    saveButtonText: {
      color: '#FFFFFF',
    },
    label: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 8,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Giao diện */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Giao diện</Text>
          <View style={[styles.settingItem, styles.settingItemLast]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🎨</Text>
              <Text style={styles.settingText}>Chế độ hiển thị</Text>
            </View>
            <Picker
              selectedValue={themeMode}
              onValueChange={(value) => setThemeMode(value as ThemeMode)}
              style={styles.picker}
            >
              <Picker.Item label="Tự động" value="auto" />
              <Picker.Item label="Sáng" value="light" />
              <Picker.Item label="Tối" value="dark" />
            </Picker>
          </View>
        </View>

        {/* Tài khoản */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tài khoản</Text>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setPasswordModalVisible(true)}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔒</Text>
              <Text style={styles.settingText}>Đặt lại mật khẩu</Text>
            </View>
            <Text style={styles.settingIcon}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingItem, styles.settingItemLast]}
            onPress={() => setBadgeModalVisible(true)}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>✓</Text>
              <Text style={styles.settingText}>Xác nhận Badge</Text>
            </View>
            <Text style={styles.settingIcon}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Đăng xuất */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.settingItem, styles.settingItemLast]}
            onPress={handleSignOut}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🚪</Text>
              <Text style={[styles.settingText, styles.dangerText]}>
                Đăng xuất
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Thông tin */}
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
            Thazh Social v1.0.0
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 5 }}>
            © 2025 Thazh Team
          </Text>
        </View>
      </ScrollView>

      {/* Modal đổi mật khẩu */}
      <Modal visible={passwordModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Đặt lại mật khẩu</Text>

          <TextInput
            style={styles.input}
            placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
            placeholderTextColor={colors.textSecondary}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />

          <TextInput
            style={styles.input}
            placeholder="Xác nhận mật khẩu mới"
            placeholderTextColor={colors.textSecondary}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setPasswordModalVisible(false);
                setNewPassword('');
                setConfirmPassword('');
              }}
            >
              <Text style={[styles.buttonText, styles.cancelButtonText]}>
                Hủy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleChangePassword}
            >
              <Text style={[styles.buttonText, styles.saveButtonText]}>
                Cập nhật
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal xác nhận badge */}
      <Modal visible={badgeModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Xác nhận Badge</Text>

          <Text style={styles.label}>Loại Badge</Text>
          <Picker
            selectedValue={badgeType}
            onValueChange={setBadgeType}
            style={styles.input}
          >
            <Picker.Item label="Cá nhân" value="individual" />
            <Picker.Item label="Tổ chức" value="organization" />
          </Picker>

          <Text style={styles.label}>Lý do yêu cầu xác nhận</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="Vui lòng mô tả lý do bạn muốn được xác nhận badge..."
            placeholderTextColor={colors.textSecondary}
            value={badgeMessage}
            onChangeText={setBadgeMessage}
            multiline
          />

          <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }}>
            Yêu cầu sẽ được gửi đến thazhteam@gmail.com để xét duyệt.
          </Text>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setBadgeModalVisible(false);
                setBadgeMessage('');
              }}
            >
              <Text style={[styles.buttonText, styles.cancelButtonText]}>
                Hủy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleBadgeRequest}
            >
              <Text style={[styles.buttonText, styles.saveButtonText]}>
                Gửi yêu cầu
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}