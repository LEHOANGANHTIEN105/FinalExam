import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import api from '../../api/api';
import colors from '../../theme/colors';

export default function CandidateHomeScreen({ user, navigation }) {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');

      const [jobResponse, categoryResponse] = await Promise.all([
        api.get('/jobs'),
        api.get('/categories'),
      ]);

      setJobs(jobResponse.data.data || []);
      setCategories(
        (categoryResponse.data.data || []).filter(
          item => item.status === 'active'
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải dữ liệu. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatSalary = (min, max) => {
    const format = value =>
      `${(value / 1000000).toLocaleString('vi-VN')} triệu`;

    if (!min && !max) return 'Thỏa thuận';
    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `Từ ${format(min)}`;
    return `Đến ${format(max)}`;
  };

  const searchJobs = () => {
    navigation.navigate('ViecLam', {
      keyword: keyword.trim(),
    });
  };

  const openJob = job => {
    navigation.navigate('JobDetail', { jobId: job._id });
  };

  const employmentLabel = type => ({
    'full-time': 'Toàn thời gian',
    'part-time': 'Bán thời gian',
    internship: 'Thực tập',
    remote: 'Từ xa',
  }[type] || 'Việc làm');

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={colors.primary}
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.topBar}>
            <View>
              <Text style={styles.hello}>
                CHÀO MỪNG BẠN ĐẾN VỚI
              </Text>
              <Text style={styles.brand}>Job Connect</Text>
            </View>

            <Pressable
              style={styles.notificationButton}
              onPress={() => navigation.navigate('ThongBao')}
            >
              <Ionicons
                name="notifications-outline"
                size={23}
                color={colors.white}
              />
            </Pressable>
          </View>

          <View style={styles.greeting}>
            <Text style={styles.greetingTitle}>
              Xin chào, {user?.fullName?.split(' ').slice(-1)[0] || 'bạn'}!
            </Text>

            <Text style={styles.greetingSubtitle}>
              Cùng tìm kiếm cơ hội nghề nghiệp mới nhé.
            </Text>
          </View>

          <View style={styles.searchBox}>
            <Ionicons
              name="search-outline"
              size={21}
              color={colors.textSecondary}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Bạn muốn tìm công việc gì?"
              placeholderTextColor={colors.textSecondary}
              value={keyword}
              onChangeText={setKeyword}
              onSubmitEditing={searchJobs}
              returnKeyType="search"
            />

            <Pressable
              onPress={searchJobs}
              style={styles.searchButton}
            >
              <Ionicons
                name="arrow-forward"
                size={19}
                color={colors.white}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.content}>
          {/* QUICK INTRO */}
          <View style={styles.promoCard}>
            <View style={styles.promoText}>
              <Text style={styles.promoTitle}>
                Công việc phù hợp{'\n'}đang chờ bạn!
              </Text>

              <Text style={styles.promoDescription}>
                Khám phá những cơ hội nghề nghiệp mới nhất.
              </Text>

              <Pressable
                style={styles.promoButton}
                onPress={() => navigation.navigate('ViecLam')}
              >
                <Text style={styles.promoButtonText}>
                  Tìm việc ngay
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={15}
                  color={colors.primary}
                />
              </Pressable>
            </View>

            <View style={styles.promoIcon}>
              <Ionicons
                name="briefcase"
                size={52}
                color={colors.white}
              />
            </View>
          </View>

          {/* CATEGORY */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Ngành nghề</Text>
              <Text style={styles.sectionSubtitle}>
                Tìm kiếm theo lĩnh vực
              </Text>
            </View>

            <Pressable
              onPress={() => navigation.navigate('ViecLam')}
            >
              <Text style={styles.seeAll}>Tất cả</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {categories.map((category, index) => (
              <Pressable
                key={category._id}
                style={styles.categoryCard}
                onPress={() =>
                  navigation.navigate('ViecLam', {
                    categoryId: category._id,
                  })
                }
              >
                <View style={styles.categoryIcon}>
                  <Ionicons
                    name={
                      index % 3 === 0
                        ? 'laptop-outline'
                        : index % 3 === 1
                        ? 'business-outline'
                        : 'layers-outline'
                    }
                    size={23}
                    color={colors.primary}
                  />
                </View>

                <Text
                  style={styles.categoryName}
                  numberOfLines={2}
                >
                  {category.name}
                </Text>
              </Pressable>
            ))}

            {!loading && categories.length === 0 && (
              <Text style={styles.emptyText}>
                Chưa có danh mục nghề nghiệp.
              </Text>
            )}
          </ScrollView>

          {/* JOB LIST */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>
                Việc làm mới nhất
              </Text>
              <Text style={styles.sectionSubtitle}>
                Những cơ hội dành cho bạn
              </Text>
            </View>

            <Pressable
              onPress={() => navigation.navigate('ViecLam')}
            >
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 35 }}
            />
          ) : error ? (
            <View style={styles.emptyBox}>
              <Ionicons
                name="cloud-offline-outline"
                size={35}
                color={colors.danger}
              />

              <Text style={styles.emptyText}>{error}</Text>

              <Pressable
                style={styles.retryButton}
                onPress={loadData}
              >
                <Text style={styles.retryText}>Thử lại</Text>
              </Pressable>
            </View>
          ) : jobs.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons
                name="briefcase-outline"
                size={38}
                color={colors.secondary}
              />

              <Text style={styles.emptyText}>
                Chưa có việc làm đang tuyển dụng.
              </Text>
            </View>
          ) : (
            jobs.slice(0, 5).map(job => (
              <Pressable
                key={job._id}
                style={styles.jobCard}
                onPress={() => openJob(job)}
              >
                <View style={styles.jobHeader}>
                  <View style={styles.companyIcon}>
                    <Ionicons
                      name="business"
                      size={24}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.jobInfo}>
                    <Text
                      style={styles.jobTitle}
                      numberOfLines={2}
                    >
                      {job.title}
                    </Text>

                    <Text
                      style={styles.company}
                      numberOfLines={1}
                    >
                      {job.company}
                    </Text>
                  </View>

                  <Ionicons
                    name="bookmark-outline"
                    size={21}
                    color={colors.textSecondary}
                  />
                </View>

                <View style={styles.tags}>
                  <Text style={styles.tag}>
                    {employmentLabel(job.employmentType)}
                  </Text>

                  <Text style={styles.tag}>
                    {job.categoryId?.name || 'Việc làm'}
                  </Text>
                </View>

                <View style={styles.jobMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color={colors.textSecondary}
                    />

                    <Text
                      style={styles.metaText}
                      numberOfLines={1}
                    >
                      {job.location || 'Chưa cập nhật'}
                    </Text>
                  </View>

                  <View style={styles.metaItem}>
                    <Ionicons
                      name="cash-outline"
                      size={16}
                      color={colors.textSecondary}
                    />

                    <Text style={styles.salary}>
                      {formatSalary(job.salaryMin, job.salaryMax)}
                    </Text>
                  </View>
                </View>

                <View style={styles.jobFooter}>
                  <Text style={styles.companyFooter}>
                    {job.company}
                  </Text>

                  <View style={styles.detailButton}>
                    <Text style={styles.detailText}>
                      Chi tiết
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={14}
                      color={colors.white}
                    />
                  </View>
                </View>
              </Pressable>
            ))
          )}

          <View style={styles.footer}>
            <Text style={styles.footerBrand}>JOB CONNECT</Text>
            <Text style={styles.footerText}>
              Kết nối cơ hội - Kiến tạo tương lai
            </Text>
          </View>
        </View>
      </ScrollView>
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

  header: {
    backgroundColor: colors.primary,
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  hello: {
    color: '#EBD8DE',
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '600',
  },

  brand: {
    color: colors.white,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },

  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: '#82485A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  greeting: {
    marginTop: 25,
  },

  greetingTitle: {
    color: colors.white,
    fontSize: 21,
    fontWeight: 'bold',
  },

  greetingSubtitle: {
    color: '#EBD8DE',
    fontSize: 12,
    marginTop: 6,
  },

  searchBox: {
    height: 54,
    backgroundColor: colors.white,
    borderRadius: 15,
    marginTop: 22,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
  },

  searchButton: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 25,
  },

  promoCard: {
    backgroundColor: '#F0E1E5',
    borderRadius: 19,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 26,
  },

  promoText: {
    flex: 1,
  },

  promoTitle: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: 'bold',
    lineHeight: 23,
  },

  promoDescription: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 7,
    lineHeight: 17,
  },

  promoButton: {
    backgroundColor: colors.white,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    marginTop: 12,
  },

  promoButtonText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },

  promoIcon: {
    width: 82,
    height: 82,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: 'bold',
  },

  sectionSubtitle: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  seeAll: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: 'bold',
  },

  categoryList: {
    gap: 11,
    paddingBottom: 25,
  },

  categoryCard: {
    width: 112,
    minHeight: 112,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },

  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },

  categoryName: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },

  jobCard: {
    backgroundColor: colors.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    marginBottom: 13,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },

  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  companyIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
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
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 20,
  },

  company: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 14,
  },

  tag: {
    backgroundColor: colors.blush,
    color: colors.primary,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
    fontSize: 10,
    overflow: 'hidden',
  },

  jobMeta: {
    marginTop: 14,
    gap: 9,
  },

  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  metaText: {
    color: colors.textSecondary,
    fontSize: 11,
    flexShrink: 1,
  },

  salary: {
    color: colors.success,
    fontSize: 12,
    fontWeight: 'bold',
  },

  jobFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 14,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  companyFooter: {
    color: colors.textSecondary,
    fontSize: 10,
    flex: 1,
  },

  detailButton: {
    backgroundColor: colors.primary,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  detailText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },

  emptyBox: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },

  emptyText: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 9,
  },

  retryText: {
    color: colors.white,
    fontWeight: 'bold',
  },

  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },

  footerBrand: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  footerText: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 5,
  },
});