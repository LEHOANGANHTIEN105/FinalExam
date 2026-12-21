import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

export default function RecruiterProfileScreen({ user, onLogout }) {
  const [profile, setProfile] = useState(user || null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const response = await api.get('/auth/me');
      setProfile(response.data.user);
    } catch (error) {
      console.log(
        'Lỗi tải hồ sơ:',
        error.response?.data?.message || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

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
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.muted}>Đang tải hồ sơ...</Text>
      </View>
    );
  }

  const information = [
    {
      icon: 'person-outline',
      label: 'Họ và tên',
      value: profile?.fullName || 'Chưa cập nhật',
    },
    {
      icon: 'mail-outline',
      label: 'Email',
      value: profile?.email || 'Chưa cập nhật',
    },
    {
      icon: 'call-outline',
      label: 'Số điện thoại',
      value: profile?.phone || 'Chưa cập nhật',
    },
    {
      icon: 'briefcase-outline',
      label: 'Vai trò',
      value: 'Nhà tuyển dụng',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="business" size={42} color="#FFFFFF" />
        </View>

        <Text style={styles.name}>
          {profile?.fullName || 'Nhà tuyển dụng'}
        </Text>

        <Text style={styles.role}>Tài khoản nhà tuyển dụng</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin tài khoản</Text>

        {information.map((item, index) => (
          <View style={styles.infoRow} key={index}>
            <View style={styles.infoIcon}>
              <Ionicons
                name={item.icon}
                size={20}
                color={colors.primary}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
          </View>
        ))}
      </View>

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
          <Text style={styles.version}>Phiên bản 1.0.0</Text>
        </View>
      </View>

      <Pressable style={styles.logoutButton} onPress={confirmLogout}>
        <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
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
  name: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 13,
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
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F4E9EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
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