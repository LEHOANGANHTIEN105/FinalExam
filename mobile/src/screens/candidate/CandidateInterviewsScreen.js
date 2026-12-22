import React, { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
  StatusBar,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

export default function CandidateInterviewsScreen() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmingId, setConfirmingId] = useState(null);

  const loadInterviews = async () => {
    try {
      const response = await api.get('/interviews/my-interviews');
      const result = response.data;

      setInterviews(
        Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.interviews)
            ? result.interviews
            : []
      );
    } catch (error) {
      console.log(
        'Load interviews error:',
        error.response?.data || error.message
      );

      Alert.alert(
        'Thông báo',
        'Không thể tải danh sách lịch phỏng vấn.'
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

  const handleRefresh = () => {
    setRefreshing(true);
    loadInterviews();
  };

  const handleConfirm = (interviewId) => {
    Alert.alert(
      'Xác nhận lịch phỏng vấn',
      'Bạn có chắc chắn muốn xác nhận lịch phỏng vấn này?',
      [
        {
          text: 'Để sau',
          style: 'cancel',
        },
        {
          text: 'Xác nhận',
          onPress: async () => {
            try {
              setConfirmingId(interviewId);

              await api.put(
                `/interviews/${interviewId}/confirm`
              );

              Alert.alert(
                'Thành công',
                'Bạn đã xác nhận lịch phỏng vấn.'
              );

              await loadInterviews();
            } catch (error) {
              Alert.alert(
                'Lỗi',
                error.response?.data?.message ||
                  'Không thể xác nhận lịch phỏng vấn.'
              );
            } finally {
              setConfirmingId(null);
            }
          },
        },
      ]
    );
  };

  const formatDate = (date) => {
    if (!date) return 'Chưa có thời gian';

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return 'Thời gian không hợp lệ';
    }

    return value.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatus = (status) => {
    const statuses = {
      scheduled: {
        label: 'Chờ xác nhận',
        color: '#D97706',
        background: '#FEF3C7',
      },
      confirmed: {
        label: 'Đã xác nhận',
        color: '#15803D',
        background: '#DCFCE7',
      },
      completed: {
        label: 'Đã hoàn thành',
        color: '#2563EB',
        background: '#DBEAFE',
      },
      cancelled: {
        label: 'Đã hủy',
        color: '#DC2626',
        background: '#FEE2E2',
      },
    };

    return statuses[status] || {
      label: status || 'Chưa xác định',
      color: '#64748B',
      background: '#F1F5F9',
    };
  };

  const getJobTitle = (item) => {
    return (
      item.applicationId?.jobId?.title ||
      item.applicationId?.job?.title ||
      item.jobId?.title ||
      'Vị trí ứng tuyển'
    );
  };

  const openMeetingLink = async (url) => {
    if (!url) return;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        'Thông báo',
        'Không thể mở đường dẫn cuộc họp.'
      );
    }
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            Đang tải lịch phỏng vấn...
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          {/* HEADER */}
          <View style={styles.header}>
            <Text style={styles.heading}>
              Lịch phỏng vấn
            </Text>

            <Text style={styles.subtitle}>
              Theo dõi và xác nhận lịch hẹn với nhà tuyển dụng
            </Text>
          </View>

          {/* SUMMARY */}
          <View style={styles.summary}>
            <View style={styles.summaryIcon}>
              <Ionicons
                name="calendar-outline"
                size={26}
                color={colors.primary}
              />
            </View>

            <View>
              <Text style={styles.summaryNumber}>
                {interviews.length}
              </Text>

              <Text style={styles.summaryLabel}>
                Tổng lịch phỏng vấn
              </Text>
            </View>
          </View>

          {/* EMPTY STATE */}
          {interviews.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons
                name="calendar-clear-outline"
                size={54}
                color="#A0AAB5"
              />

              <Text style={styles.emptyTitle}>
                Chưa có lịch phỏng vấn
              </Text>

              <Text style={styles.emptyText}>
                Lịch phỏng vấn sẽ xuất hiện tại đây khi nhà tuyển dụng tạo lịch hẹn cho bạn.
              </Text>
            </View>
          ) : (
            interviews.map((item) => {
              const status = getStatus(item.status);
              const id = item._id || item.id;

              const recruiterName =
                item.recruiterId?.fullName ||
                'Nhà tuyển dụng';

              return (
                <View key={id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.iconBox}>
                      <Ionicons
                        name="people-outline"
                        size={22}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.headerText}>
                      <Text style={styles.jobTitle}>
                        {getJobTitle(item)}
                      </Text>

                      <Text style={styles.recruiter}>
                        {recruiterName}
                      </Text>
                    </View>
                  </View>

                  {/* TIME */}
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="time-outline"
                      size={19}
                      color="#64748B"
                    />

                    <Text style={styles.infoText}>
                      {formatDate(item.scheduledAt)}
                    </Text>
                  </View>

                  {/* LOCATION */}
                  {item.location ? (
                    <View style={styles.infoRow}>
                      <Ionicons
                        name="location-outline"
                        size={19}
                        color="#64748B"
                      />

                      <Text style={styles.infoText}>
                        {item.location}
                      </Text>
                    </View>
                  ) : null}

                  {/* MEETING LINK */}
                  {item.meetingUrl ? (
                    <Pressable
                      style={styles.infoRow}
                      onPress={() =>
                        openMeetingLink(item.meetingUrl)
                      }
                    >
                      <Ionicons
                        name="videocam-outline"
                        size={19}
                        color={colors.primary}
                      />

                      <Text style={styles.linkText}>
                        Mở liên kết phỏng vấn
                      </Text>
                    </Pressable>
                  ) : null}

                  {/* NOTE */}
                  {item.note ? (
                    <View style={styles.noteBox}>
                      <Text style={styles.noteLabel}>
                        Ghi chú
                      </Text>

                      <Text style={styles.noteText}>
                        {item.note}
                      </Text>
                    </View>
                  ) : null}

                  {/* STATUS */}
                  <View style={styles.statusRow}>
                    <Text style={styles.statusTitle}>
                      Trạng thái
                    </Text>

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: status.background,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: status.color,
                          fontWeight: '700',
                        }}
                      >
                        {status.label}
                      </Text>
                    </View>
                  </View>

                  {/* CONFIRM BUTTON */}
                  {item.status === 'scheduled' ? (
                    <Pressable
                      style={[
                        styles.confirmButton,
                        confirmingId === id &&
                          styles.disabledButton,
                      ]}
                      disabled={confirmingId === id}
                      onPress={() => handleConfirm(id)}
                    >
                      {confirmingId === id ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons
                            name="checkmark-circle-outline"
                            size={20}
                            color="#FFFFFF"
                          />

                          <Text style={styles.confirmText}>
                            Xác nhận lịch
                          </Text>
                        </>
                      )}
                    </Pressable>
                  ) : null}
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },

  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 18,
    paddingTop: 0,
    paddingBottom: 30,
  },

  center: {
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
    paddingHorizontal: 36,
    paddingTop: 18,
    paddingBottom: 24,
    marginHorizontal: -18,
    marginTop: 0,
    marginBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.white,
  },

  subtitle: {
    fontSize: 13,
    color: '#EBD8DE',
    marginTop: 6,
    lineHeight: 19,
  },

  summary: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#F4E9EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  summaryNumber: {
    fontSize: 23,
    fontWeight: '800',
    color: colors.primary,
  },

  summaryLabel: {
    color: colors.textSecondary,
    fontSize: 12,
  },

  empty: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    marginTop: 8,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginTop: 14,
  },

  emptyText: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 7,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  iconBox: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#F4E9EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  headerText: {
    flex: 1,
  },

  jobTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },

  recruiter: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  infoText: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    marginLeft: 9,
    lineHeight: 19,
  },

  linkText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 9,
  },

  noteBox: {
    backgroundColor: '#F8F3F2',
    padding: 12,
    borderRadius: 10,
    marginTop: 3,
    marginBottom: 13,
  },

  noteLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 5,
  },

  noteText: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 19,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
    marginBottom: 15,
  },

  statusTitle: {
    color: colors.textSecondary,
    fontSize: 13,
  },

  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },

  confirmButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  confirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.6,
  },
});