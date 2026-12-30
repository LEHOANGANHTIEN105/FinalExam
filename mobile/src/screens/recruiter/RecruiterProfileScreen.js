
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
  Alert,
  TextInput,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

export default function RecruiterProfileScreen({ user, onLogout }) {
  const [profile, setProfile] = useState(user || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [phone, setPhone] = useState(user?.phone || '');
  const [editingPhone, setEditingPhone] = useState(false);
  const [saving, setSaving] = useState(false);

  // Tải hồ sơ
  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/auth/me');
      const userData = response.data.user;

      setProfile(userData);
      setPhone(userData.phone || '');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Không thể tải thông tin tài khoản. Vui lòng kiểm tra Internet.';

      setError(message);
      console.log('Lỗi tải hồ sơ:', message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Lấy chữ viết tắt họ tên
  const getInitials = (fullName) => {
    if (!fullName) return 'JC';

    const words = fullName.trim().split(/\s+/);

    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }

    return (
      words[0].charAt(0) +
      words[words.length - 1].charAt(0)
    ).toUpperCase();
  };

  // Cập nhật số điện thoại
  const handleSavePhone = async () => {
    const normalizedPhone = phone.trim();

    if (
      normalizedPhone !== '' &&
      !/^[0-9+\s().-]{8,20}$/.test(normalizedPhone)
    ) {
      Alert.alert(
        'Số điện thoại không hợp lệ',
        'Vui lòng nhập số điện thoại từ 8 đến 20 ký tự hợp lệ.'
      );
      return;
    }

    try {
      setSaving(true);

      const response = await api.put('/auth/me', {
        phone: normalizedPhone,
      });

      setProfile(response.data.user);
      setPhone(response.data.user.phone || '');
      setEditingPhone(false);

      Alert.alert(
        'Thành công',
        'Cập nhật số điện thoại thành công!'
      );
    } catch (err) {
      Alert.alert(
        'Cập nhật thất bại',
        err.response?.data?.message ||
          'Không thể cập nhật số điện thoại. Vui lòng thử lại.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Hủy chỉnh sửa
  const handleCancelEdit = () => {
    setPhone(profile?.phone || '');
    setEditingPhone(false);
  };

  // Đăng xuất
  const confirmLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất khỏi Job Connect?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
        <Text style={styles.muted}>Đang tải hồ sơ...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* THÔNG TIN NHÀ TUYỂN DỤNG */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(profile?.fullName)}
          </Text>
        </View>

        <Text style={styles.name}>
          {profile?.fullName || 'Nhà tuyển dụng'}
        </Text>

        <Text style={styles.role}>
          Tài khoản nhà tuyển dụng
        </Text>
      </View>

      {/* THÔNG TIN TÀI KHOẢN */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Thông tin tài khoản
        </Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons
              name="cloud-offline-outline"
              size={35}
              color="#D9534F"
            />

            <Text style={styles.errorTitle}>
              Không thể tải hồ sơ
            </Text>

            <Text style={styles.errorMessage}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={loadProfile}
            >
              <Ionicons
                name="refresh-outline"
                size={18}
                color="#FFFFFF"
              />
              <Text style={styles.retryText}>
                Thử tải lại
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* HỌ VÀ TÊN */}
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.label}>Họ và tên</Text>
                <Text style={styles.value}>
                  {profile?.fullName || 'Chưa cập nhật'}
                </Text>
              </View>
            </View>

            {/* EMAIL */}
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>
                  {profile?.email || 'Chưa cập nhật'}
                </Text>
              </View>
            </View>

            {/* SỐ ĐIỆN THOẠI */}
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="call-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.label}>Số điện thoại</Text>

                {editingPhone ? (
                  <TextInput
                    style={styles.phoneInput}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="Nhập số điện thoại"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="phone-pad"
                    maxLength={20}
                  />
                ) : (
                  <Text style={styles.value}>
                    {profile?.phone || 'Chưa cập nhật'}
                  </Text>
                )}
              </View>

              {!editingPhone && (
                <Pressable
                  style={styles.editButton}
                  onPress={() => setEditingPhone(true)}
                >
                  <Ionicons
                    name="create-outline"
                    size={17}
                    color="#FFFFFF"
                  />
                  <Text style={styles.editButtonText}>Sửa</Text>
                </Pressable>
              )}
            </View>

            {/* NÚT LƯU VÀ HỦY */}
            {editingPhone && (
              <View style={styles.editActions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={handleCancelEdit}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>Hủy</Text>
                </Pressable>

                <Pressable
                  style={styles.saveButton}
                  onPress={handleSavePhone}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator
                      size="small"
                      color="#FFFFFF"
                    />
                  ) : (
                    <>
                      <Ionicons
                        name="save-outline"
                        size={17}
                        color="#FFFFFF"
                      />
                      <Text style={styles.saveText}>
                        Lưu thay đổi
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            )}

            {/* VAI TRÒ */}
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="briefcase-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.label}>Vai trò</Text>
                <Text style={styles.value}>
                  Nhà tuyển dụng
                </Text>
              </View>
            </View>
          </>
        )}
      </View>

      {/* GIỚI THIỆU */}
      <View style={styles.about}>
        <Ionicons
          name="information-circle-outline"
          size={22}
          color={colors.primary}
        />

        <View style={styles.aboutContent}>
          <Text style={styles.aboutTitle}>Job Connect</Text>

          <Text style={styles.aboutText}>
            Nền tảng kết nối nhà tuyển dụng và ứng viên.
          </Text>

          <Text style={styles.version}>
            Phiên bản 1.0.0
          </Text>
        </View>
      </View>

      {/* ĐĂNG XUẤT */}
      <Pressable
        style={styles.logoutButton}
        onPress={confirmLogout}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color="#FFFFFF"
        />
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 18,
    paddingBottom: 35,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  muted: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 8,
  },

  header: {
    alignItems: 'center',
    paddingVertical: 25,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
  },

  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
  },

  name: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 13,
    textAlign: 'center',
  },

  role: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 5,
  },

  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginTop: 17,
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 10,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1E8EB',
    gap: 10,
  },

  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F4E9EC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  infoContent: {
    flex: 1,
  },

  label: {
    fontSize: 11,
    color: colors.textSecondary,
  },

  value: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginTop: 4,
  },

  phoneInput: {
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 5,
    color: colors.text,
    fontSize: 13,
  },

  editButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 11,
    height: 36,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  editButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 5,
    marginBottom: 15,
  },

  cancelButton: {
    paddingHorizontal: 17,
    minHeight: 40,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },

  saveButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 15,
    minHeight: 40,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  saveText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  errorContainer: {
    alignItems: 'center',
    paddingVertical: 18,
  },

  errorTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
  },

  errorMessage: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 7,
  },

  retryButton: {
    backgroundColor: colors.primary,
    borderRadius: 9,
    paddingHorizontal: 17,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 15,
  },

  retryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  about: {
    flexDirection: 'row',
    backgroundColor: '#F4E9EC',
    borderRadius: 13,
    padding: 14,
    marginTop: 17,
  },

  aboutContent: {
    flex: 1,
    marginLeft: 10,
  },

  aboutTitle: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },

  aboutText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },

  version: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 7,
  },

  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#C04452',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 22,
  },

  logoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 8,
  },
});
