import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

export default function ProfileScreen({ user, onLogout }) {
  const [profile, setProfile] = useState(user || null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [editingPhone, setEditingPhone] = useState(false);
  const [phone, setPhone] = useState(user?.phone || '');

  // Tải thông tin tài khoản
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
        'Không thể tải thông tin tài khoản. Vui lòng kiểm tra kết nối Internet.';

      setError(message);

      console.log('PROFILE ERROR:', message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Lấy chữ viết tắt từ họ tên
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

  // Lưu số điện thoại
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
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  const getRoleName = (role) => {
    const roles = {
      candidate: 'Ứng viên',
      recruiter: 'Nhà tuyển dụng',
      admin: 'Quản trị viên',
    };

    return roles[role] || 'Người dùng';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tài khoản của tôi</Text>

        <Text style={styles.headerSubtitle}>
          Quản lý thông tin cá nhân của bạn
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* THÔNG TIN CÁ NHÂN */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(profile?.fullName)}
            </Text>
          </View>

          <Text style={styles.fullName}>
            {profile?.fullName || 'Người dùng Job Connect'}
          </Text>

          <Text style={styles.role}>
            {getRoleName(profile?.role)}
          </Text>
        </View>

        {/* THÔNG TIN TÀI KHOẢN */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Thông tin tài khoản
          </Text>

          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
              style={{ marginVertical: 20 }}
            />
          ) : error ? (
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
                  color={colors.white}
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
                    size={19}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Họ và tên</Text>

                  <Text style={styles.infoValue}>
                    {profile?.fullName || 'Chưa cập nhật'}
                  </Text>
                </View>
              </View>

              {/* EMAIL */}
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons
                    name="mail-outline"
                    size={19}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Email</Text>

                  <Text style={styles.infoValue}>
                    {profile?.email || 'Chưa cập nhật'}
                  </Text>
                </View>
              </View>

              {/* SỐ ĐIỆN THOẠI */}
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons
                    name="call-outline"
                    size={19}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    Số điện thoại
                  </Text>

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
                    <Text style={styles.infoValue}>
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
                      size={18}
                      color={colors.white}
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
                        color={colors.white}
                      />
                    ) : (
                      <>
                        <Ionicons
                          name="save-outline"
                          size={17}
                          color={colors.white}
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
                    name="shield-checkmark-outline"
                    size={19}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Vai trò</Text>

                  <Text style={styles.infoValue}>
                    {getRoleName(profile?.role)}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        {/* GIỚI THIỆU */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Về Job Connect
          </Text>

          <View style={styles.aboutRow}>
            <Ionicons
              name="briefcase-outline"
              size={21}
              color={colors.primary}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.aboutTitle}>
                Job Connect
              </Text>

              <Text style={styles.aboutDescription}>
                Nền tảng kết nối ứng viên và nhà tuyển dụng.
              </Text>
            </View>
          </View>

          <Text style={styles.version}>
            Phiên bản 1.0.0
          </Text>
        </View>

        {/* ĐĂNG XUẤT */}
        <Pressable
          style={styles.logoutButton}
          onPress={confirmLogout}
        >
          <Ionicons
            name="log-out-outline"
            size={20}
            color={colors.white}
          />

          <Text style={styles.logoutText}>
            Đăng xuất
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    backgroundColor: colors.primary,
    paddingTop: 58,
    paddingHorizontal: 22,
    paddingBottom: 25,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  headerTitle: {
    color: colors.white,
    fontSize: 23,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: colors.blush,
    fontSize: 12,
    marginTop: 7,
  },

  content: {
    padding: 17,
    paddingBottom: 35,
  },

  profileCard: {
    backgroundColor: colors.white,
    borderRadius: 17,
    padding: 23,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  avatar: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
    borderWidth: 2,
    borderColor: colors.secondary,
  },

  avatarText: {
    color: colors.primary,
    fontSize: 27,
    fontWeight: 'bold',
  },

  fullName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  role: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },

  section: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 17,
    marginTop: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },

  sectionTitle: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
    gap: 12,
  },

  infoIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    color: colors.textSecondary,
    fontSize: 11,
  },

  infoValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },

  phoneInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 5,
    color: colors.text,
    fontSize: 13,
  },

  editButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  editButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },

  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: -3,
    marginBottom: 18,
  },

  cancelButton: {
    paddingHorizontal: 17,
    minHeight: 40,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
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
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },

  errorContainer: {
    alignItems: 'center',
    paddingVertical: 15,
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
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },

  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  aboutTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: 'bold',
  },

  aboutDescription: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
    lineHeight: 17,
  },

  version: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 17,
    textAlign: 'center',
  },

  logoutButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 20,
  },

  logoutText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
});