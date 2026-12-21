import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Pressable,
  Alert,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

const StatCard = ({ title, value, icon, color }) => (
  <View style={styles.statCard}>
    <View style={[styles.iconBox, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={23} color={color} />
    </View>

    <Text style={styles.statValue}>{value ?? 0}</Text>
    <Text style={styles.statTitle}>{title}</Text>
  </View>
);

export default function RecruiterHomeScreen({ user, navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.log(
        'Lỗi Dashboard:',
        error.response?.data?.message || error.message
      );

      Alert.alert(
        'Không thể tải dữ liệu',
        error.response?.data?.message || 'Vui lòng thử lại.'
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

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>
          Đang tải dữ liệu tuyển dụng...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Xin chào,</Text>
          <Text style={styles.userName}>
            {user?.fullName || 'Nhà tuyển dụng'}
          </Text>
          <Text style={styles.subtitle}>
            Cùng tìm kiếm nhân tài phù hợp nhé!
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="briefcase"
            size={27}
            color={colors.white}
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        Tổng quan tuyển dụng
      </Text>

      <View style={styles.statsGrid}>
        <StatCard
          title="Tổng tin tuyển dụng"
          value={stats?.totalJobs}
          icon="briefcase-outline"
          color="#672D3F"
        />

        <StatCard
          title="Tin đang hiển thị"
          value={stats?.publishedJobs}
          icon="checkmark-circle-outline"
          color="#3A8D68"
        />

        <StatCard
          title="Tổng hồ sơ"
          value={stats?.totalApplications}
          icon="document-text-outline"
          color="#B47A35"
        />

        <StatCard
          title="Hồ sơ chờ duyệt"
          value={stats?.pendingApplications}
          icon="time-outline"
          color="#C07845"
        />

        <StatCard
          title="Hồ sơ được chấp nhận"
          value={stats?.acceptedApplications}
          icon="checkmark-done-outline"
          color="#3A8D68"
        />

        <StatCard
          title="Lịch phỏng vấn sắp tới"
          value={stats?.upcomingInterviews}
          icon="calendar-outline"
          color="#7A65A8"
        />
      </View>

      <Text style={styles.sectionTitle}>
        Quản lý tuyển dụng
      </Text>

      <View style={styles.menuCard}>
        <Pressable
          style={styles.menuItem}
          onPress={() => navigation.navigate('Tin tuyển dụng')}
        >
          <View style={styles.menuIcon}>
            <Ionicons
              name="briefcase-outline"
              size={22}
              color={colors.primary}
            />
          </View>

          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>
              Tin tuyển dụng
            </Text>
            <Text style={styles.menuDescription}>
              Quản lý và đăng tin tuyển dụng
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textSecondary}
          />
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.menuItem}
          onPress={() => navigation.navigate('RecruiterApplications')}
        >
          <View style={styles.menuIcon}>
            <Ionicons
              name="people-outline"
              size={22}
              color={colors.primary}
            />
          </View>

          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>
              Hồ sơ ứng viên
            </Text>
            <Text style={styles.menuDescription}>
              Xem và xử lý hồ sơ ứng tuyển
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textSecondary}
          />
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.menuItem}
          onPress={() => navigation.navigate('RecruiterInterviews')}
        >
          <View style={styles.menuIcon}>
            <Ionicons
              name="calendar-outline"
              size={22}
              color={colors.primary}
            />
          </View>

          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>
              Lịch phỏng vấn
            </Text>
            <Text style={styles.menuDescription}>
              Theo dõi lịch phỏng vấn ứng viên
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Job Connect · Nhà tuyển dụng
        </Text>
      </View>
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

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: 12,
    color: colors.textSecondary,
  },

  header: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  greeting: {
    color: '#F4E9EC',
    fontSize: 14,
  },

  userName: {
    color: colors.white,
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 5,
  },

  subtitle: {
    color: '#F4E9EC',
    fontSize: 12,
    marginTop: 7,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF25',
    justifyContent: 'center',
    alignItems: 'center',
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 14,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  statCard: {
    width: '48%',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  statValue: {
    color: colors.text,
    fontSize: 25,
    fontWeight: 'bold',
  },

  statTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },

  menuCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 17,
  },

  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: colors.blush,
    justifyContent: 'center',
    alignItems: 'center',
  },

  menuText: {
    flex: 1,
    marginLeft: 12,
  },

  menuTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: 'bold',
  },

  menuDescription: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
  },

  footer: {
    alignItems: 'center',
    marginTop: 25,
  },

  footerText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
});