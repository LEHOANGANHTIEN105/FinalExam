import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import api from '../../api/api';
import colors from '../../theme/colors';

export default function NotificationScreen() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = async () => {
    try {
      const response = await api.get('/notifications');

      setNotifications(response.data.data || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.log(
        'NOTIFICATION ERROR:',
        error.response?.data?.message || error.message
      );

      Alert.alert(
        'Thông báo',
        error.response?.data?.message ||
          'Không thể tải danh sách thông báo.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      await loadNotifications();
    } catch (error) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message ||
          'Không thể cập nhật thông báo.'
      );
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) {
      Alert.alert('Thông báo', 'Bạn không còn thông báo chưa đọc.');
      return;
    }

    try {
      await api.put('/notifications/read-all');
      await loadNotifications();

      Alert.alert('Thành công', 'Tất cả thông báo đã được đánh dấu đã đọc.');
    } catch (error) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message ||
          'Không thể cập nhật thông báo.'
      );
    }
  };

  const deleteNotification = (id) => {
    Alert.alert(
      'Xóa thông báo',
      'Bạn có chắc chắn muốn xóa thông báo này?',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/notifications/${id}`);
              await loadNotifications();
            } catch (error) {
              Alert.alert(
                'Lỗi',
                error.response?.data?.message ||
                  'Không thể xóa thông báo.'
              );
            }
          },
        },
      ]
    );
  };

  const formatDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getIcon = (type) => {
    const iconMap = {
      application: 'document-text-outline',
      interview: 'calendar-outline',
      job: 'briefcase-outline',
      system: 'information-circle-outline',
    };

    return iconMap[type] || 'notifications-outline';
  };

  const openNotification = (item) => {
    if (!item.isRead) {
      markAsRead(item._id);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Thông báo</Text>
          <Text style={styles.headerSubtitle}>
            Cập nhật mới nhất từ Job Connect
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="notifications-outline"
            size={25}
            color={colors.white}
          />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadNotifications();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {notifications.length}
            </Text>
            <Text style={styles.summaryLabel}>Tổng thông báo</Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: colors.primaryLight }]}>
              {unreadCount}
            </Text>
            <Text style={styles.summaryLabel}>Chưa đọc</Text>
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Danh sách thông báo</Text>

          <Pressable
            onPress={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <Text
              style={[
                styles.markAllText,
                unreadCount === 0 && styles.disabledText,
              ]}
            >
              Đọc tất cả
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 40 }}
          />
        ) : notifications.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons
              name="notifications-off-outline"
              size={48}
              color={colors.secondary}
            />

            <Text style={styles.emptyTitle}>
              Chưa có thông báo
            </Text>

            <Text style={styles.emptyDescription}>
              Những cập nhật về hồ sơ và công việc sẽ xuất hiện tại đây.
            </Text>
          </View>
        ) : (
          notifications.map((item) => (
            <Pressable
              key={item._id}
              style={[
                styles.card,
                !item.isRead && styles.unreadCard,
              ]}
              onPress={() => openNotification(item)}
            >
              <View style={styles.cardTop}>
                <View style={styles.notificationIcon}>
                  <Ionicons
                    name={getIcon(item.type)}
                    size={23}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.notificationContent}>
                  <View style={styles.titleRow}>
                    <Text style={styles.notificationTitle}>
                      {item.title || 'Thông báo Job Connect'}
                    </Text>

                    {!item.isRead && (
                      <View style={styles.unreadDot} />
                    )}
                  </View>

                  <Text style={styles.message}>
                    {item.message || 'Bạn có một thông báo mới.'}
                  </Text>

                  <Text style={styles.date}>
                    {formatDate(item.createdAt)}
                  </Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.readStatus}>
                  {item.isRead ? 'Đã đọc' : 'Chưa đọc'}
                </Text>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => deleteNotification(item._id)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={15}
                    color={colors.danger}
                  />
                  <Text style={styles.deleteText}>Xóa</Text>
                </Pressable>
              </View>
            </Pressable>
          ))
        )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerIcon: {
    position: 'relative',
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: 'bold',
  },
  content: {
    padding: 17,
    paddingBottom: 30,
  },
  summary: {
    backgroundColor: colors.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryNumber: {
    color: colors.primary,
    fontSize: 23,
    fontWeight: 'bold',
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },
  summaryDivider: {
    width: 1,
    height: 35,
    backgroundColor: colors.border,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 23,
    marginBottom: 13,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: 'bold',
  },
  markAllText: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: 'bold',
  },
  disabledText: {
    opacity: 0.4,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: colors.border,
  },
  unreadCard: {
    borderColor: colors.secondary,
    backgroundColor: colors.cream,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 11,
  },
  notificationIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  notificationTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: 'bold',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryLight,
  },
  message: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },
  date: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 8,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 12,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readStatus: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    padding: 5,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 11,
  },
  emptyBox: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 28,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: 'bold',
    fontSize: 15,
    marginTop: 14,
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 7,
  },
});