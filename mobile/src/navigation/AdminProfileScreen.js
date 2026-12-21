import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import api from '../../api/api';
import colors from '../../theme/colors';

export default function AdminProfileScreen({ user, onLogout }) {
  const [profile, setProfile] = useState(user || {});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        const response = await api.get('/auth/me');

        if (mounted) {
          setProfile(response.data?.data || user || {});
        }
      } catch (error) {
        if (mounted) {
          setProfile(user || {});
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, []);

  const confirmLogout = () => {
    Alert.alert(
      'Xác nhận đăng xuất',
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

  const fullName = profile?.fullName || 'Quản trị viên';
  const email = profile?.email || 'Chưa cập nhật';
  const phone = profile?.phone || 'Chưa cập nhật';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="shield-checkmark" size={38} color="#FFFFFF" />
        </View>

        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.role}>Quản trị viên</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin tài khoản</Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <>
            <InfoRow icon="person-outline" label="Họ và tên" value={fullName} />
            <InfoRow icon="mail-outline" label="Email" value={email} />
            <InfoRow icon="call-outline" label="Số điện thoại" value={phone} />
            <InfoRow
              icon="shield-checkmark-outline"
              label="Vai trò"
              value="Quản trị viên"
            />
          </>
        )}
      </View>

      <View style={styles.about}>
        <Text style={styles.aboutTitle}>Job Connect</Text>
        <Text style={styles.aboutText}>
          Nền tảng kết nối nhà tuyển dụng và ứng viên.
        </Text>
        <Text style={styles.version}>Phiên bản 1.0.0</Text>
      </View>

      <Pressable
        style={styles.logoutButton}
        onPress={confirmLogout}
      >
        <Ionicons name="log-out-outline" size={21} color="#FFFFFF" />
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </Pressable>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={21} color={colors.primary} />
      </View>

      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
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
    alignItems: 'center',
    paddingVertical: 30,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#9D5365',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
  },
  role: {
    color: '#F4E9EC',
    marginTop: 7,
    fontSize: 14,
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 17,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    color: colors.secondaryText,
    fontSize: 12,
  },
  infoValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  about: {
    alignItems: 'center',
    marginHorizontal: 16,
    padding: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
  },
  aboutTitle: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: 'bold',
  },
  aboutText: {
    color: colors.secondaryText,
    fontSize: 13,
    marginTop: 7,
  },
  version: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 8,
  },
  logoutButton: {
    margin: 16,
    marginTop: 18,
    marginBottom: 30,
    backgroundColor: colors.primary,
    borderRadius: 13,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 9,
  },
});