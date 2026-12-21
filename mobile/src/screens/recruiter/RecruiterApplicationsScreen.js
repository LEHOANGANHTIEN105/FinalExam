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
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

const STATUS = {
  pending: { label: 'Đang chờ', color: '#B7791F' },
  reviewing: { label: 'Đang xem xét', color: '#3976A8' },
  accepted: { label: 'Đã chấp nhận', color: '#27845B' },
  rejected: { label: 'Đã từ chối', color: '#C04452' },
  withdrawn: { label: 'Đã rút hồ sơ', color: '#806D73' },
};

export default function RecruiterApplicationsScreen() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);

  const loadJobs = async () => {
    try {
      const response = await api.get('/jobs/my-jobs');
      const data = response.data.data || [];

      setJobs(data);

      if (selectedJob) {
        const currentJob = data.find(
          (job) => job._id === selectedJob._id
        );

        if (currentJob) {
          setSelectedJob(currentJob);
          await loadApplications(currentJob._id);
        } else {
          setSelectedJob(null);
          setApplications([]);
        }
      }
    } catch (error) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message || 'Không thể tải danh sách tin.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadApplications = async (jobId) => {
    setLoadingApplications(true);

    try {
      const response = await api.get(`/applications/job/${jobId}`);
      setApplications(response.data.data || []);
    } catch (error) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message || 'Không thể tải hồ sơ ứng tuyển.'
      );
    } finally {
      setLoadingApplications(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadJobs();
    }, [])
  );

  const selectJob = (job) => {
    setSelectedJob(job);
    loadApplications(job._id);
  };

  const updateStatus = (application, status) => {
    const statusInfo = STATUS[status];

    Alert.alert(
      'Xác nhận cập nhật',
      `Bạn muốn chuyển hồ sơ của ${application.candidateId?.fullName || 'ứng viên'} sang "${statusInfo.label}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xác nhận',
          onPress: async () => {
            try {
              await api.put(`/applications/${application._id}/status`, {
                status,
              });

              Alert.alert('Thành công', 'Đã cập nhật trạng thái hồ sơ.');

              if (selectedJob) {
                await loadApplications(selectedJob._id);
              }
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

  const renderJob = ({ item }) => (
    <Pressable
      style={[
        styles.jobCard,
        selectedJob?._id === item._id && styles.selectedJob,
      ]}
      onPress={() => selectJob(item)}
    >
      <View style={styles.jobIcon}>
        <Ionicons name="briefcase-outline" size={21} color={colors.primary} />
      </View>

      <View style={styles.jobInfo}>
        <Text style={styles.jobTitle}>{item.title}</Text>
        <Text style={styles.jobLocation}>{item.location}</Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={colors.textSecondary}
      />
    </Pressable>
  );

  const renderApplication = ({ item }) => {
    const candidate = item.candidateId || {};
    const status = STATUS[item.status] || STATUS.pending;

    return (
      <View style={styles.applicationCard}>
        <View style={styles.candidateHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={23} color={colors.primary} />
          </View>

          <View style={styles.candidateInfo}>
            <Text style={styles.candidateName}>
              {candidate.fullName || 'Ứng viên'}
            </Text>
            <Text style={styles.candidateEmail}>
              {candidate.email || 'Chưa có email'}
            </Text>
            <Text style={styles.candidatePhone}>
              {candidate.phone || 'Chưa có số điện thoại'}
            </Text>
          </View>
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Trạng thái</Text>
          <View style={[styles.statusBadge, { backgroundColor: status.color + '18' }]}>
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        {!!item.coverLetter && (
          <View style={styles.coverLetter}>
            <Text style={styles.coverTitle}>Thư ứng tuyển</Text>
            <Text style={styles.coverText}>{item.coverLetter}</Text>
          </View>
        )}

        {!!item.cvUrl && (
          <View style={styles.cvRow}>
            <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            <Text style={styles.cvText}>Ứng viên đã cung cấp liên kết CV</Text>
          </View>
        )}

        {!['withdrawn', 'accepted', 'rejected'].includes(item.status) && (
          <View style={styles.actionGroup}>
            <Pressable
              style={[styles.statusButton, styles.reviewButton]}
              onPress={() => updateStatus(item, 'reviewing')}
            >
              <Text style={styles.buttonText}>Xem xét</Text>
            </Pressable>

            <Pressable
              style={[styles.statusButton, styles.acceptButton]}
              onPress={() => updateStatus(item, 'accepted')}
            >
              <Text style={styles.buttonText}>Chấp nhận</Text>
            </Pressable>

            <Pressable
              style={[styles.statusButton, styles.rejectButton]}
              onPress={() => updateStatus(item, 'rejected')}
            >
              <Text style={styles.buttonText}>Từ chối</Text>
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
        <Text style={styles.muted}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={selectedJob ? applications : jobs}
        keyExtractor={(item) => item._id}
        renderItem={selectedJob ? renderApplication : renderJob}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadJobs();
            }}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View>
            <Text style={styles.heading}>Quản lý ứng viên</Text>
            <Text style={styles.subtitle}>
              {selectedJob
                ? 'Danh sách hồ sơ ứng tuyển'
                : 'Chọn tin tuyển dụng để xem hồ sơ'}
            </Text>

            {selectedJob && (
              <View style={styles.selectedHeader}>
                <Text style={styles.selectedTitle} numberOfLines={2}>
                  {selectedJob.title}
                </Text>
                <Pressable
                  onPress={() => {
                    setSelectedJob(null);
                    setApplications([]);
                  }}
                >
                  <Text style={styles.backText}>← Tất cả tin tuyển dụng</Text>
                </Pressable>
              </View>
            )}

            {!selectedJob && (
              <Text style={styles.sectionTitle}>
                Tin tuyển dụng của bạn ({jobs.length})
              </Text>
            )}

            {selectedJob && loadingApplications && (
              <ActivityIndicator
                color={colors.primary}
                style={{ marginVertical: 15 }}
              />
            )}

            {selectedJob && !loadingApplications && (
              <Text style={styles.sectionTitle}>
                Hồ sơ ứng tuyển ({applications.length})
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name={selectedJob ? 'people-outline' : 'briefcase-outline'}
              size={45}
              color="#C9B7BD"
            />
            <Text style={styles.emptyTitle}>
              {selectedJob
                ? 'Chưa có hồ sơ ứng tuyển'
                : 'Chưa có tin tuyển dụng'}
            </Text>
            <Text style={styles.muted}>
              {selectedJob
                ? 'Các hồ sơ ứng tuyển sẽ xuất hiện tại đây.'
                : 'Hãy đăng tin tuyển dụng để nhận hồ sơ.'}
            </Text>
          </View>
        }
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  muted: { color: colors.textSecondary, fontSize: 12, marginTop: 8 },
  heading: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: 18,
  },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 5 },
  list: { paddingHorizontal: 16, paddingBottom: 25, flexGrow: 1 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 22,
    marginBottom: 12,
  },
  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
    borderRadius: 13,
    padding: 13,
    marginBottom: 10,
  },
  selectedJob: { borderColor: colors.primary, borderWidth: 1.5 },
  jobIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: '#F4E9EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 14, fontWeight: 'bold', color: colors.text },
  jobLocation: { fontSize: 12, color: colors.textSecondary, marginTop: 5 },
  selectedHeader: {
    backgroundColor: '#F4E9EC',
    padding: 13,
    borderRadius: 12,
    marginTop: 17,
  },
  selectedTitle: { color: colors.primary, fontWeight: 'bold', fontSize: 14 },
  backText: { color: colors.primary, fontSize: 12, marginTop: 10 },
  applicationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
  },
  candidateHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#F4E9EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  candidateInfo: { flex: 1 },
  candidateName: { fontSize: 15, fontWeight: 'bold', color: colors.text },
  candidateEmail: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  candidatePhone: { fontSize: 12, color: colors.textSecondary, marginTop: 3 },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 13,
  },
  statusLabel: { fontSize: 12, color: colors.textSecondary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: 'bold' },
  coverLetter: {
    backgroundColor: '#FAF6F7',
    padding: 11,
    borderRadius: 9,
    marginTop: 12,
  },
  coverTitle: { fontSize: 12, fontWeight: 'bold', color: colors.text },
  coverText: { fontSize: 12, color: colors.textSecondary, marginTop: 6, lineHeight: 19 },
  cvRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  cvText: { fontSize: 12, color: colors.primary, marginLeft: 6 },
  actionGroup: { flexDirection: 'row', gap: 7, marginTop: 15 },
  statusButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  reviewButton: { backgroundColor: '#3976A8' },
  acceptButton: { backgroundColor: '#27845B' },
  rejectButton: { backgroundColor: '#C04452' },
  buttonText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  empty: { alignItems: 'center', paddingTop: 55, paddingHorizontal: 15 },
  emptyTitle: { fontSize: 15, fontWeight: 'bold', color: colors.text, marginTop: 13 },
});