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

const statusInfo = {
  pending: {
    label: 'Chờ xử lý',
    color: '#B7791F',
    background: '#FFF4D6',
  },
  reviewing: {
    label: 'Đang xem xét',
    color: '#326A9B',
    background: '#E5F1FC',
  },
  accepted: {
    label: 'Được chấp nhận',
    color: '#287A51',
    background: '#E3F5E9',
  },
  rejected: {
    label: 'Đã từ chối',
    color: '#B33A42',
    background: '#FCE8E8',
  },
  withdrawn: {
    label: 'Đã rút hồ sơ',
    color: '#806D73',
    background: '#F0E9EB',
  },
};

export default function MyApplicationsScreen({ navigation }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadApplications = async () => {
    try {
      const response = await api.get('/applications/my-applications');

      setApplications(response.data.data || []);
    } catch (error) {
      console.log(
        'APPLICATION ERROR:',
        error.response?.data?.message || error.message
      );

      Alert.alert(
        'Thông báo',
        error.response?.data?.message ||
          'Không thể tải danh sách hồ sơ ứng tuyển.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadApplications();
    }, [])
  );

  const withdrawApplication = (applicationId) => {
    Alert.alert(
      'Xác nhận rút hồ sơ',
      'Bạn có chắc chắn muốn rút hồ sơ ứng tuyển này không?',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Rút hồ sơ',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.put(
                `/applications/${applicationId}/withdraw`
              );

              Alert.alert('Thành công', 'Đã rút hồ sơ ứng tuyển.');

              loadApplications();
            } catch (error) {
              Alert.alert(
                'Không thể rút hồ sơ',
                error.response?.data?.message ||
                  'Vui lòng thử lại.'
              );
            }
          },
        },
      ]
    );
  };

  const getStatus = (status) => {
    return statusInfo[status] || {
      label: status || 'Chưa xác định',
      color: colors.textSecondary,
      background: colors.blush,
    };
  };

  const formatDate = (date) => {
    if (!date) return 'Chưa cập nhật';

    return new Date(date).toLocaleDateString('vi-VN');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hồ sơ ứng tuyển</Text>
        <Text style={styles.headerSubtitle}>
          Theo dõi quá trình tìm kiếm công việc của bạn
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadApplications();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.summary}>
          <View style={styles.summaryIcon}>
            <Ionicons
              name="document-text-outline"
              size={25}
              color={colors.primary}
            />
          </View>

          <View>
            <Text style={styles.summaryNumber}>
              {applications.length}
            </Text>
            <Text style={styles.summaryLabel}>
              Tổng số hồ sơ đã ứng tuyển
            </Text>
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Danh sách hồ sơ</Text>
          <Text style={styles.count}>
            {applications.length} hồ sơ
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 35 }}
          />
        ) : applications.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons
              name="folder-open-outline"
              size={48}
              color={colors.secondary}
            />

            <Text style={styles.emptyTitle}>
              Bạn chưa ứng tuyển công việc nào
            </Text>

            <Text style={styles.emptyDescription}>
              Hãy khám phá việc làm và gửi hồ sơ ứng tuyển nhé!
            </Text>

            <Pressable
              style={styles.button}
              onPress={() => navigation.navigate('ViecLam')}
            >
              <Text style={styles.buttonText}>Khám phá việc làm</Text>
            </Pressable>
          </View>
        ) : (
          applications.map((application) => {
            const job = application.jobId || {};
            const status = getStatus(application.status);

            return (
              <View
                key={application._id}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <View style={styles.jobIcon}>
                    <Ionicons
                      name="briefcase-outline"
                      size={22}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.jobInfo}>
                    <Text style={styles.jobTitle}>
                      {job.title || 'Công việc không còn khả dụng'}
                    </Text>

                    <Text style={styles.company}>
                      {job.company || 'Chưa cập nhật công ty'}
                    </Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons
                    name="location-outline"
                    size={15}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.metaText}>
                    {job.location || 'Chưa cập nhật địa điểm'}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={15}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.metaText}>
                    Ngày ứng tuyển: {formatDate(application.createdAt)}
                  </Text>
                </View>

                <View style={styles.cardFooter}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: status.background },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: status.color },
                      ]}
                    >
                      {status.label}
                    </Text>
                  </View>

                  {application.status === 'pending' && (
                    <Pressable
                      style={styles.withdrawButton}
                      onPress={() =>
                        withdrawApplication(application._id)
                      }
                    >
                      <Text style={styles.withdrawText}>
                        Rút hồ sơ
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })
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
    paddingBottom: 30,
  },
  summary: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primary,
  },
  summaryLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 3,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 21,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
  },
  jobIcon: {
    width: 43,
    height: 43,
    borderRadius: 11,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    color: colors.text,
    fontWeight: 'bold',
    fontSize: 14,
  },
  company: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 9,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  withdrawButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  withdrawText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: 'bold',
  },
  emptyBox: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 15,
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 17,
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
});