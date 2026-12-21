import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

const STATUS = {
  scheduled: { label: 'Chờ phỏng vấn', color: '#B7791F' },
  confirmed: { label: 'Đã xác nhận', color: '#27845B' },
  completed: { label: 'Đã hoàn thành', color: '#3976A8' },
  cancelled: { label: 'Đã hủy', color: '#C04452' },
};

const formatDate = (value) => {
  if (!value) return 'Chưa xác định';

  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function RecruiterInterviewsScreen() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadInterviews = async () => {
    try {
      const response = await api.get('/interviews/my-interviews');
      setInterviews(response.data.data || []);
    } catch (error) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message || 'Không thể tải lịch phỏng vấn.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadInterviews();
    }, [])
  );

  const updateStatus = (interview, status) => {
    const isCancel = status === 'cancelled';

    Alert.alert(
      isCancel ? 'Hủy lịch phỏng vấn' : 'Hoàn thành phỏng vấn',
      isCancel
        ? 'Bạn có chắc muốn hủy lịch phỏng vấn này không?'
        : 'Xác nhận lịch phỏng vấn đã hoàn thành?',
      [
        { text: 'Quay lại', style: 'cancel' },
        {
          text: 'Xác nhận',
          style: isCancel ? 'destructive' : 'default',
          onPress: async () => {
            try {
              await api.put(`/interviews/${interview._id}/status`, {
                status,
              });

              Alert.alert('Thành công', 'Đã cập nhật lịch phỏng vấn.');
              loadInterviews();
            } catch (error) {
              Alert.alert(
                'Không thể cập nhật',
                error.response?.data?.message || 'Vui lòng thử lại.'
              );
            }
          },
        },
      ]
    );
  };

  const renderInterview = ({ item }) => {
    const candidate = item.candidateId || {};
    const status = STATUS[item.status] || {
      label: item.status || 'Chưa xác định',
      color: colors.textSecondary,
    };

    const isFinished = ['completed', 'cancelled'].includes(item.status);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconBox}>
            <Ionicons
              name="calendar-outline"
              size={23}
              color={colors.primary}
            />
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.candidateName}>
              {candidate.fullName || 'Ứng viên'}
            </Text>
            <Text style={styles.email}>
              {candidate.email || 'Chưa có email'}
            </Text>
          </View>

          <View style={[styles.badge, { backgroundColor: status.color + '18' }]}>
            <Text style={[styles.badgeText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={17} color={colors.primary} />
          <Text style={styles.infoText}>{formatDate(item.scheduledAt)}</Text>
        </View>

        {!!item.location && (
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={17} color={colors.primary} />
            <Text style={styles.infoText}>{item.location}</Text>
          </View>
        )}

        {!!item.meetingUrl && (
          <Pressable
            style={styles.infoRow}
            onPress={() => Linking.openURL(item.meetingUrl)}
          >
            <Ionicons name="videocam-outline" size={17} color={colors.primary} />
            <Text style={styles.linkText}>Mở liên kết phỏng vấn</Text>
          </Pressable>
        )}

        {!!item.note && (
          <View style={styles.noteBox}>
            <Text style={styles.noteTitle}>Ghi chú</Text>
            <Text style={styles.noteText}>{item.note}</Text>
          </View>
        )}

        {!isFinished && (
          <View style={styles.actions}>
            <Pressable
              style={[styles.actionButton, styles.completeButton]}
              onPress={() => updateStatus(item, 'completed')}
            >
              <Ionicons name="checkmark-circle-outline" size={17} color="#FFFFFF" />
              <Text style={styles.actionText}>Hoàn thành</Text>
            </Pressable>

            <Pressable
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => updateStatus(item, 'cancelled')}
            >
              <Ionicons name="close-circle-outline" size={17} color="#FFFFFF" />
              <Text style={styles.actionText}>Hủy lịch</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.muted}>Đang tải lịch phỏng vấn...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={interviews}
        keyExtractor={(item) => item._id}
        renderItem={renderInterview}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadInterviews();
            }}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>Lịch phỏng vấn</Text>
            <Text style={styles.subtitle}>
              Theo dõi và quản lý lịch hẹn với ứng viên
            </Text>
            <Text style={styles.count}>
              Tổng cộng {interviews.length} lịch phỏng vấn
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="calendar-outline"
              size={48}
              color="#C9B7BD"
            />
            <Text style={styles.emptyTitle}>Chưa có lịch phỏng vấn</Text>
            <Text style={styles.muted}>
              Lịch phỏng vấn được tạo sẽ hiển thị tại đây.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    marginTop: 7,
  },
  list: {
    padding: 16,
    paddingBottom: 30,
    flexGrow: 1,
  },
  header: {
    marginBottom: 18,
  },
  heading: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 5,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 17,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  iconBox: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#F4E9EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
  },
  candidateName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  email: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  infoText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginLeft: 9,
    flex: 1,
  },
  linkText: {
    color: colors.primary,
    fontSize: 12,
    marginLeft: 9,
    textDecorationLine: 'underline',
  },
  noteBox: {
    backgroundColor: '#FAF6F7',
    padding: 11,
    borderRadius: 9,
    marginTop: 2,
  },
  noteTitle: {
    fontWeight: 'bold',
    fontSize: 12,
    color: colors.text,
  },
  noteText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  actions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 15,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 9,
    gap: 5,
  },
  completeButton: {
    backgroundColor: '#27845B',
  },
  cancelButton: {
    backgroundColor: '#C04452',
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 55,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 13,
  },
});