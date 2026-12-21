import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Pressable,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

const STAT_ITEMS = [
  { key: 'totalUsers', title: 'Tổng người dùng', icon: 'people-outline' },
  { key: 'totalCandidates', title: 'Ứng viên', icon: 'person-outline' },
  { key: 'totalRecruiters', title: 'Nhà tuyển dụng', icon: 'briefcase-outline' },
  { key: 'activeUsers', title: 'Tài khoản hoạt động', icon: 'checkmark-circle-outline' },
  { key: 'lockedUsers', title: 'Tài khoản bị khóa', icon: 'lock-closed-outline' },
  { key: 'totalJobs', title: 'Tổng tin tuyển dụng', icon: 'document-text-outline' },
  { key: 'publishedJobs', title: 'Tin đang hiển thị', icon: 'newspaper-outline' },
  { key: 'totalApplications', title: 'Tổng hồ sơ ứng tuyển', icon: 'folder-outline' },
  { key: 'totalInterviews', title: 'Tổng lịch phỏng vấn', icon: 'calendar-outline' },
  { key: 'totalCategories', title: 'Danh mục ngành nghề', icon: 'grid-outline' },
];

export default function AdminHomeScreen({ user, navigation }) {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      setError('');
      const response = await api.get('/admin/overview');
      setStats(response.data?.data || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải dữ liệu tổng quan.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.welcome}>
        <Text style={styles.hello}>Xin chào,</Text>
        <Text style={styles.name}>
          {user?.fullName || 'Quản trị viên'}
        </Text>
        <Text style={styles.subtitle}>
          Quản lý người dùng và hoạt động hệ thống.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Tổng quan hệ thống</Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loader}
        />
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={loadStats}>
            <Text style={styles.retry}>Thử lại</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.grid}>
          {STAT_ITEMS.map((item) => (
            <View key={item.key} style={styles.statCard}>
              <View style={styles.iconBox}>
                <Ionicons
                  name={item.icon}
                  size={23}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.statNumber}>
                {stats[item.key] ?? 0}
              </Text>
              <Text style={styles.statTitle}>{item.title}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>Chức năng quản trị</Text>

      <View style={styles.menu}>
        <Pressable
          style={({ pressed }) => [
            styles.menuItem,
            pressed && styles.menuItemPressed,
          ]}
          onPress={() => navigation.navigate('AdminUsers')}
          android_ripple={{ color: '#F4E9EC' }}
        >
          <View style={styles.menuIcon}>
            <Ionicons
              name="people-outline"
              size={24}
              color={colors.primary}
            />
          </View>

          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>
              Quản lý người dùng
            </Text>
            <Text style={styles.menuDescription}>
              Xem, tìm kiếm, khóa và mở khóa tài khoản
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={colors.secondaryText}
          />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  welcome: {
    backgroundColor: colors.primary,
    padding: 22,
    paddingTop: 28,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  hello: {
    color: '#F4E9EC',
    fontSize: 15,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 5,
  },
  subtitle: {
    color: '#F4E9EC',
    fontSize: 13,
    marginTop: 8,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: 'bold',
    marginHorizontal: 18,
    marginTop: 23,
    marginBottom: 13,
  },
  loader: {
    margin: 35,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  statCard: {
    width: '46%',
    backgroundColor: '#FFFFFF',
    margin: '2%',
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    color: colors.primary,
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 12,
  },
  statTitle: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 5,
  },
  menu: {
    paddingHorizontal: 16,
    paddingBottom: 25,
  },
  menuItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
  },
  menuItemPressed: {
    opacity: 0.7,
    backgroundColor: '#F4E9EC',
  },
  menuIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: {
    flex: 1,
    marginLeft: 12,
  },
  menuTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: 'bold',
  },
  menuDescription: {
    color: colors.secondaryText,
    fontSize: 11,
    marginTop: 4,
  },
  errorBox: {
    margin: 18,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  errorText: {
    color: '#B42318',
  },
  retry: {
    color: colors.primary,
    fontWeight: 'bold',
    marginTop: 10,
  },
});