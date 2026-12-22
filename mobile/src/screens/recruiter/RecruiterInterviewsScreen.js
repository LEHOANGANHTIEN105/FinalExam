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
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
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

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export default function RecruiterInterviewsScreen() {
  const [interviews, setInterviews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);

  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [note, setNote] = useState('');

  const [loadingApplications, setLoadingApplications] = useState(false);

  const loadInterviews = async () => {
    try {
      const response = await api.get('/interviews/my-interviews');
      setInterviews(response.data.data || []);
    } catch (error) {
      Alert.alert(
        'Lỗi',
        getErrorMessage(error, 'Không thể tải lịch phỏng vấn.')
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadJobs = async () => {
    try {
      const response = await api.get('/jobs/my-jobs');
      setJobs(response.data.data || []);
    } catch (error) {
      Alert.alert(
        'Lỗi',
        getErrorMessage(error, 'Không thể tải tin tuyển dụng.')
      );
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadInterviews();
    }, [])
  );

  const openCreateModal = async () => {
    setSelectedJob(null);
    setSelectedApplication(null);
    setApplications([]);
    setDate('');
    setTime('');
    setLocation('');
    setMeetingUrl('');
    setNote('');

    setModalVisible(true);
    await loadJobs();
  };

  const selectJob = async (job) => {
    setSelectedJob(job);
    setSelectedApplication(null);
    setApplications([]);
    setLoadingApplications(true);

    try {
      const response = await api.get(`/applications/job/${job._id}`);
      const list = response.data.data || [];

      // Không cho tạo lịch cho hồ sơ đã rút.
      setApplications(
        list.filter((item) => item.status !== 'withdrawn')
      );

    } catch (error) {
      Alert.alert(
        'Lỗi',
        getErrorMessage(error, 'Không thể tải hồ sơ ứng tuyển.')
      );
    } finally {
      setLoadingApplications(false);
    }
  };

  const resetForm = () => {
    setSelectedJob(null);
    setSelectedApplication(null);
    setApplications([]);
    setDate('');
    setTime('');
    setLocation('');
    setMeetingUrl('');
    setNote('');
  };

  const createInterview = async () => {
    if (!selectedJob) {
      Alert.alert('Thông báo', 'Vui lòng chọn tin tuyển dụng.');
      return;
    }

    if (!selectedApplication) {
      Alert.alert('Thông báo', 'Vui lòng chọn ứng viên.');
      return;
    }

    if (!date.trim() || !time.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập ngày và giờ phỏng vấn.');
      return;
    }

    // Định dạng ngày: YYYY-MM-DD
    // Định dạng giờ: HH:mm
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      Alert.alert(
        'Ngày không hợp lệ',
        'Vui lòng nhập ngày theo định dạng YYYY-MM-DD.'
      );
      return;
    }

    if (!/^\d{2}:\d{2}$/.test(time.trim())) {
      Alert.alert(
        'Giờ không hợp lệ',
        'Vui lòng nhập giờ theo định dạng HH:mm.'
      );
      return;
    }

    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = time.split(':').map(Number);

    const scheduledDate = new Date(
      year,
      month - 1,
      day,
      hour,
      minute
    );

    if (
      scheduledDate.getFullYear() !== year ||
      scheduledDate.getMonth() !== month - 1 ||
      scheduledDate.getDate() !== day ||
      hour > 23 ||
      minute > 59
    ) {
      Alert.alert('Thông báo', 'Ngày hoặc giờ không hợp lệ.');
      return;
    }

    if (scheduledDate <= new Date()) {
      Alert.alert(
        'Thông báo',
        'Thời gian phỏng vấn phải ở tương lai.'
      );
      return;
    }

    if (!location.trim() && !meetingUrl.trim()) {
      Alert.alert(
        'Thông báo',
        'Vui lòng nhập địa điểm hoặc liên kết phỏng vấn.'
      );
      return;
    }

    if (meetingUrl.trim()) {
      const validUrl = /^https?:\/\/.+/i.test(meetingUrl.trim());

      if (!validUrl) {
        Alert.alert(
          'Liên kết không hợp lệ',
          'Liên kết phải bắt đầu bằng http:// hoặc https://.'
        );
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        applicationId: selectedApplication._id,
        scheduledAt: scheduledDate.toISOString(),
        location: location.trim(),
        meetingUrl: meetingUrl.trim(),
        note: note.trim(),
      };

      await api.post('/interviews', payload);

      setModalVisible(false);
      resetForm();

      Alert.alert(
        'Thành công',
        'Đã tạo lịch phỏng vấn và gửi thông báo cho ứng viên.'
      );

      await loadInterviews();

    } catch (error) {
      Alert.alert(
        'Không thể tạo lịch',
        getErrorMessage(error, 'Vui lòng kiểm tra và thử lại.')
      );
    } finally {
      setSaving(false);
    }
  };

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
                getErrorMessage(error, 'Vui lòng thử lại.')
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

  const renderCreateModal = () => (
    <Modal
      visible={modalVisible}
      animationType="slide"
      transparent
      onRequestClose={() => setModalVisible(false)}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Tạo lịch phỏng vấn</Text>
              <Text style={styles.modalSubtitle}>
                Nhập thông tin lịch hẹn với ứng viên
              </Text>
            </View>

            <Pressable
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={23} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.fieldLabel}>1. Chọn tin tuyển dụng *</Text>

            {jobs.length === 0 ? (
              <View style={styles.emptySelect}>
                <Text style={styles.muted}>
                  Chưa có tin tuyển dụng. Hãy tạo tin tuyển dụng trước.
                </Text>
              </View>
            ) : (
              jobs.map((job) => (
                <Pressable
                  key={job._id}
                  style={[
                    styles.selectItem,
                    selectedJob?._id === job._id && styles.selectedItem,
                  ]}
                  onPress={() => selectJob(job)}
                >
                  <Ionicons
                    name={
                      selectedJob?._id === job._id
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={20}
                    color={colors.primary}
                  />

                  <View style={styles.selectItemInfo}>
                    <Text style={styles.selectItemTitle}>{job.title}</Text>
                    <Text style={styles.selectItemSubtitle}>
                      {job.company || 'Chưa có tên công ty'}
                    </Text>
                  </View>
                </Pressable>
              ))
            )}

            <Text style={styles.fieldLabel}>2. Chọn ứng viên *</Text>

            {!selectedJob ? (
              <Text style={styles.helperText}>
                Vui lòng chọn tin tuyển dụng trước.
              </Text>
            ) : loadingApplications ? (
              <ActivityIndicator color={colors.primary} />
            ) : applications.length === 0 ? (
              <View style={styles.emptySelect}>
                <Text style={styles.muted}>
                  Tin tuyển dụng này chưa có hồ sơ ứng tuyển phù hợp.
                </Text>
              </View>
            ) : (
              applications.map((application) => {
                const candidate = application.candidateId || {};
                const selected = selectedApplication?._id === application._id;

                return (
                  <Pressable
                    key={application._id}
                    style={[
                      styles.selectItem,
                      selected && styles.selectedItem,
                    ]}
                    onPress={() => setSelectedApplication(application)}
                  >
                    <Ionicons
                      name={selected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={colors.primary}
                    />

                    <View style={styles.selectItemInfo}>
                      <Text style={styles.selectItemTitle}>
                        {candidate.fullName || 'Ứng viên'}
                      </Text>
                      <Text style={styles.selectItemSubtitle}>
                        {candidate.email || 'Chưa có email'}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            )}

            <Text style={styles.fieldLabel}>3. Ngày phỏng vấn *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: 2026-12-25"
              placeholderTextColor="#999"
              value={date}
              onChangeText={setDate}
              keyboardType="numbers-and-punctuation"
            />

            <Text style={styles.helperText}>Định dạng: YYYY-MM-DD</Text>

            <Text style={styles.fieldLabel}>4. Giờ phỏng vấn *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: 09:00"
              placeholderTextColor="#999"
              value={time}
              onChangeText={setTime}
              keyboardType="numbers-and-punctuation"
            />

            <Text style={styles.helperText}>Định dạng 24 giờ: HH:mm</Text>

            <Text style={styles.fieldLabel}>5. Địa điểm phỏng vấn</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: Văn phòng công ty tại Nha Trang"
              placeholderTextColor="#999"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.fieldLabel}>6. Link phỏng vấn trực tuyến</Text>
            <TextInput
              style={styles.input}
              placeholder="https://meet.google.com/..."
              placeholderTextColor="#999"
              value={meetingUrl}
              onChangeText={setMeetingUrl}
              autoCapitalize="none"
              keyboardType="url"
            />

            <Text style={styles.fieldLabel}>7. Ghi chú</Text>
            <TextInput
              style={[styles.input, styles.noteInput]}
              placeholder="Nội dung cần chuẩn bị..."
              placeholderTextColor="#999"
              value={note}
              onChangeText={setNote}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.helperText}>
              * Bắt buộc. Cần nhập địa điểm hoặc link phỏng vấn.
            </Text>

            <Pressable
              style={[
                styles.saveButton,
                (saving || jobs.length === 0) && styles.disabledButton,
              ]}
              onPress={createInterview}
              disabled={saving || jobs.length === 0}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="calendar-outline" size={19} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Lưu lịch phỏng vấn</Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={styles.backButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.backButtonText}>Đóng</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );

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

            <View style={styles.headerBottom}>
              <Text style={styles.count}>
                Tổng cộng {interviews.length} lịch phỏng vấn
              </Text>

              <Pressable
                style={styles.createButton}
                onPress={openCreateModal}
              >
                <Ionicons name="add-circle-outline" size={19} color="#FFFFFF" />
                <Text style={styles.createButtonText}>Tạo lịch</Text>
              </Pressable>
            </View>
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
              Nhấn nút Tạo lịch để đặt lịch hẹn với ứng viên.
            </Text>
          </View>
        }
      />

      {renderCreateModal()}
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
  headerBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 17,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 5,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: '92%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  modalSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 5,
  },
  closeButton: {
    padding: 7,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 15,
    marginBottom: 9,
  },
  selectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8D9DD',
    marginBottom: 8,
  },
  selectedItem: {
    borderColor: colors.primary,
    backgroundColor: '#F8EEF1',
  },
  selectItemInfo: {
    marginLeft: 10,
    flex: 1,
  },
  selectItemTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text,
  },
  selectItemSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
  emptySelect: {
    padding: 13,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8D9DD',
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8D9DD',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 13,
    color: colors.text,
  },
  noteInput: {
    height: 85,
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
    borderRadius: 11,
    marginTop: 22,
    gap: 8,
  },
  disabledButton: {
    opacity: 0.55,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  backButton: {
    alignItems: 'center',
    padding: 13,
    marginBottom: 15,
  },
  backButtonText: {
    color: colors.textSecondary,
    fontWeight: 'bold',
  },
});