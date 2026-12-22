import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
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

const formatSalary = (min, max) => {
  if (!min && !max) return 'Thỏa thuận';

  const format = (value) =>
    `${(value / 1000000).toLocaleString('vi-VN')} triệu`;

  if (min && max) return `${format(min)} - ${format(max)}`;
  return min ? `Từ ${format(min)}` : `Đến ${format(max)}`;
};

const getStatus = (status) => {
  switch (status) {
    case 'published':
      return { label: 'Đang tuyển', color: '#27845B' };
    case 'draft':
      return { label: 'Bản nháp', color: '#B7791F' };
    case 'closed':
      return { label: 'Đã đóng', color: '#9A6572' };
    default:
      return { label: status || 'Chưa xác định', color: colors.textSecondary };
  }
};

export default function RecruiterJobsScreen({ navigation }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadJobs = async () => {
    try {
      const response = await api.get('/jobs/my-jobs');

      console.log('===== RECRUITER JOBS DEBUG =====');
      console.log('HTTP Status:', response.status);
      console.log('Success:', response.data?.success);
      console.log('Count:', response.data?.count);
      console.log('Data is array:', Array.isArray(response.data?.data));
      console.log('Jobs:', JSON.stringify(response.data?.data, null, 2));

      if (response.data?.success) {
        setJobs(
          Array.isArray(response.data.data)
            ? response.data.data
            : []
        );
      } else {
        console.log('API không trả về success: true');
        setJobs([]);
      }
    } catch (error) {
      console.log('===== RECRUITER JOBS ERROR =====');
      console.log('HTTP Status:', error.response?.status);
      console.log('Message:', error.response?.data?.message || error.message);

      Alert.alert(
        'Lỗi',
        error.response?.data?.message ||
        'Không thể tải danh sách tin tuyển dụng.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadJobs();
    }, [])
  );

  const deleteJob = (job) => {
    Alert.alert(
      'Xóa tin tuyển dụng',
      `Bạn có chắc muốn xóa tin "${job.title}" không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/jobs/${job._id}`);
              Alert.alert('Thành công', 'Đã xóa tin tuyển dụng.');
              loadJobs();
            } catch (error) {
              Alert.alert(
                'Không thể xóa',
                error.response?.data?.message || 'Vui lòng thử lại.'
              );
            }
          },
        },
      ]
    );
  };

  const renderJob = ({ item }) => {
    const status = getStatus(item.status);

    return (
      <View style={styles.jobCard}>
        <View style={styles.jobHeader}>
          <View style={styles.jobIcon}>
            <Ionicons name="briefcase-outline" size={23} color={colors.primary} />
          </View>

          <View style={styles.jobInfo}>
            <Text style={styles.jobTitle}>{item.title}</Text>
            <Text style={styles.company}>{item.company}</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={17} color={colors.textSecondary} />
          <Text style={styles.detailText}>{item.location}</Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={17} color={colors.textSecondary} />
          <Text style={styles.detailText}>
            {formatSalary(item.salaryMin, item.salaryMax)}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={[styles.status, { backgroundColor: status.color + '18' }]}>
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.actionButton}
              onPress={() =>
                navigation.navigate('RecruiterJobForm', {
                  jobId: item._id,
                })
              }
            >
              <Ionicons name="create-outline" size={19} color={colors.primary} />
              <Text style={styles.editText}>Sửa</Text>
            </Pressable>

            <Pressable
              style={styles.actionButton}
              onPress={() => deleteJob(item)}
            >
              <Ionicons name="trash-outline" size={19} color="#C04452" />
              <Text style={styles.deleteText}>Xóa</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Đang tải tin tuyển dụng...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Tin tuyển dụng</Text>
          <Text style={styles.subtitle}>
            Quản lý các vị trí đang tuyển của bạn
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate('RecruiterJobForm')}
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
          <Text style={styles.addText}>Đăng tin</Text>
        </Pressable>
      </View>

      <Text style={styles.count}>
        Tổng cộng {jobs.length} tin tuyển dụng
      </Text>

      <FlatList
        data={jobs}
        keyExtractor={(item) => item._id}
        renderItem={renderJob}
        contentContainerStyle={styles.list}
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
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="briefcase-outline" size={48} color="#C9B7BD" />
            <Text style={styles.emptyTitle}>Chưa có tin tuyển dụng</Text>
            <Text style={styles.emptyText}>
              Hãy đăng tin tuyển dụng đầu tiên của bạn.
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
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 10,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: 12,
  },
  list: {
    paddingBottom: 25,
    flexGrow: 1,
  },
  jobCard: {
    backgroundColor: colors.surface || '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: colors.border || '#E8D9DD',
  },
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
  },
  jobIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F4E9EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
  },
  company: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginLeft: 7,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#F0E6E9',
    paddingTop: 12,
    marginTop: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  status: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    gap: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editText: {
    color: colors.primary,
    marginLeft: 4,
    fontSize: 12,
  },
  deleteText: {
    color: '#C04452',
    marginLeft: 4,
    fontSize: 12,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 65,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 14,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 7,
    textAlign: 'center',
  },
});