import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import api from '../../api/api';
import colors from '../../theme/colors';

export default function JobDetailScreen({ route, navigation }) {
  const { jobId } = route.params || {};

  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [cvUrl, setCvUrl] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const formatSalary = (min, max) => {
    const format = (value) =>
      `${(value / 1000000).toLocaleString('vi-VN')} triệu`;

    if (!min && !max) return 'Thỏa thuận';
    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `Từ ${format(min)}`;
    return `Đến ${format(max)}`;
  };

  const loadJob = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(`/jobs/${jobId}`);
      setJob(response.data.data);
    } catch (err) {
      console.log('JOB DETAIL ERROR:', err.message);
      setError(
        err.response?.data?.message ||
        'Không thể tải thông tin việc làm.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJob();
  }, [jobId]);

  const handleApply = async () => {
    if (!coverLetter.trim()) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập thư giới thiệu trước khi ứng tuyển.'
      );
      return;
    }

    try {
      setSubmitting(true);

      await api.post('/applications', {
        jobId,
        coverLetter: coverLetter.trim(),
        cvUrl: cvUrl.trim(),
      });

      Alert.alert(
        'Ứng tuyển thành công',
        'Hồ sơ ứng tuyển của bạn đã được gửi.',
        [
          {
            text: 'Đóng',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err) {
      console.log('APPLY ERROR:', err.message);

      Alert.alert(
        'Không thể ứng tuyển',
        err.response?.data?.message ||
        'Đã xảy ra lỗi. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Đang tải thông tin...</Text>
      </View>
    );
  }

  if (error || !job) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="alert-circle-outline"
          size={45}
          color={colors.danger}
        />
        <Text style={styles.errorText}>
          {error || 'Không tìm thấy công việc.'}
        </Text>

        <Pressable style={styles.button} onPress={loadJob}>
          <Text style={styles.buttonText}>Thử lại</Text>
        </Pressable>

        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Quay lại</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.hero}>
          <View style={styles.companyIcon}>
            <Ionicons
              name="business-outline"
              size={34}
              color={colors.primary}
            />
          </View>

          <Text style={styles.jobTitle}>{job.title}</Text>
          <Text style={styles.company}>{job.company}</Text>

          <View style={styles.heroMeta}>
            <View style={styles.metaItem}>
              <Ionicons
                name="location-outline"
                size={16}
                color={colors.textSecondary}
              />
              <Text style={styles.metaText}>{job.location}</Text>
            </View>

            <View style={styles.metaItem}>
              <Ionicons
                name="cash-outline"
                size={16}
                color={colors.textSecondary}
              />
              <Text style={styles.metaText}>
                {formatSalary(job.salaryMin, job.salaryMax)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin công việc</Text>

          <View style={styles.infoRow}>
            <Ionicons
              name="briefcase-outline"
              size={19}
              color={colors.primary}
            />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Hình thức làm việc</Text>
              <Text style={styles.infoValue}>
                {job.employmentType || 'Chưa cập nhật'}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="grid-outline"
              size={19}
              color={colors.primary}
            />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Danh mục</Text>
              <Text style={styles.infoValue}>
                {job.categoryId?.name || 'Chưa cập nhật'}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="calendar-outline"
              size={19}
              color={colors.primary}
            />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Ngày đăng</Text>
              <Text style={styles.infoValue}>
                {job.createdAt
                  ? new Date(job.createdAt).toLocaleDateString('vi-VN')
                  : 'Chưa cập nhật'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mô tả công việc</Text>
          <Text style={styles.description}>
            {job.description || 'Chưa có mô tả công việc.'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gửi hồ sơ ứng tuyển</Text>

          <Text style={styles.inputLabel}>Thư giới thiệu *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Giới thiệu bản thân và lý do bạn phù hợp với công việc..."
            placeholderTextColor={colors.textSecondary}
            value={coverLetter}
            onChangeText={setCoverLetter}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.inputLabel}>Đường dẫn CV (không bắt buộc)</Text>
          <TextInput
            style={styles.input}
            placeholder="https://..."
            placeholderTextColor={colors.textSecondary}
            value={cvUrl}
            onChangeText={setCvUrl}
            autoCapitalize="none"
            keyboardType="url"
          />

          <Text style={styles.note}>
            * Hãy kiểm tra thông tin trước khi gửi hồ sơ.
          </Text>

          <Pressable
            style={[
              styles.button,
              submitting && styles.buttonDisabled,
            ]}
            onPress={handleApply}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Ionicons
                  name="paper-plane-outline"
                  size={18}
                  color={colors.white}
                />
                <Text style={styles.buttonText}>Ứng tuyển ngay</Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 35,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    gap: 12,
  },
  loadingText: {
    color: colors.textSecondary,
    marginTop: 8,
  },
  errorText: {
    color: colors.danger,
    textAlign: 'center',
  },
  backText: {
    color: colors.primary,
    marginTop: 8,
  },
  hero: {
    backgroundColor: colors.white,
    borderRadius: 17,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  companyIcon: {
    width: 65,
    height: 65,
    borderRadius: 18,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  jobTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  company: {
    color: colors.primaryLight,
    fontSize: 14,
    marginTop: 7,
    fontWeight: '600',
  },
  heroMeta: {
    width: '100%',
    marginTop: 17,
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 13,
    flex: 1,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 17,
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  infoValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
  },
  description: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 22,
  },
  inputLabel: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 13,
    marginBottom: 8,
    marginTop: 8,
  },
  textArea: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    padding: 12,
    color: colors.text,
    fontSize: 13,
    backgroundColor: colors.cream,
  },
  input: {
    height: 47,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    paddingHorizontal: 12,
    color: colors.text,
    fontSize: 13,
    backgroundColor: colors.cream,
  },
  note: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 10,
    marginBottom: 15,
  },
  button: {
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 15,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
});