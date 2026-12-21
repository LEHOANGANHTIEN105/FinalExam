import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

export default function ProfileScreen({ user, onLogout }) {
  const [profile, setProfile] = useState(user || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);

        const response = await api.get('/auth/me');

        setProfile(response.data.user);
      } catch (error) {
        console.log(
          'PROFILE ERROR:',
          error.response?.data?.message || error.message
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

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
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={42}
              color={colors.primary}
            />
          </View>

          <Text style={styles.fullName}>
            {profile?.fullName || 'Người dùng Job Connect'}
          </Text>

          <Text style={styles.role}>
            {getRoleName(profile?.role)}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin tài khoản</Text>

          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
              style={{ marginVertical: 20 }}
            />
          ) : (
            <>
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

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons
                    name="call-outline"
                    size={19}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Số điện thoại</Text>
                  <Text style={styles.infoValue}>
                    {profile?.phone || 'Chưa cập nhật'}
                  </Text>
                </View>
              </View>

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

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Về Job Connect</Text>

          <View style={styles.aboutRow}>
            <Ionicons
              name="briefcase-outline"
              size={21}
              color={colors.primary}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.aboutTitle}>Job Connect</Text>
              <Text style={styles.aboutDescription}>
                Nền tảng kết nối ứng viên và nhà tuyển dụng.
              </Text>
            </View>
          </View>

          <Text style={styles.version}>Phiên bản 1.0.0</Text>
        </View>

        <Pressable
          style={styles.logoutButton}
          onPress={confirmLogout}
        >
          <Ionicons
            name="log-out-outline"
            size={20}
            color={colors.white}
          />

          <Text style={styles.logoutText}>Đăng xuất</Text>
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
  },
  fullName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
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