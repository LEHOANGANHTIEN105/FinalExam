import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';

import colors from '../theme/colors';

export default function HomeScreen({ user, onLogout }) {
  const roleInfo = {
    candidate: {
      title: 'Ứng viên',
      icon: '👤',
      description: 'Tìm kiếm việc làm và theo dõi hồ sơ ứng tuyển.',
      features: ['Tìm kiếm việc làm', 'Quản lý hồ sơ ứng tuyển', 'Theo dõi lịch phỏng vấn'],
    },
    recruiter: {
      title: 'Nhà tuyển dụng',
      icon: '🏢',
      description: 'Quản lý tin tuyển dụng và ứng viên.',
      features: ['Đăng tin tuyển dụng', 'Quản lý tin tuyển dụng', 'Theo dõi hồ sơ ứng viên'],
    },
    admin: {
      title: 'Quản trị viên',
      icon: '⚙️',
      description: 'Quản lý người dùng và hoạt động hệ thống.',
      features: ['Quản lý tài khoản', 'Quản lý hệ thống', 'Theo dõi hoạt động'],
    },
  };

  const info = roleInfo[user?.role];

  if (!info) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Không xác định được vai trò tài khoản.</Text>
        <Pressable style={styles.button} onPress={onLogout}>
          <Text style={styles.buttonText}>Đăng xuất</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.logo}>Job Connect</Text>
        <Text style={styles.subtitle}>Kết nối cơ hội - Kiến tạo tương lai</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.greeting}>Xin chào,</Text>
        <Text style={styles.name}>{user.fullName}</Text>

        <View style={styles.card}>
          <Text style={styles.roleIcon}>{info.icon}</Text>
          <Text style={styles.role}>{info.title}</Text>
          <Text style={styles.description}>{info.description}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Chức năng chính</Text>

          {info.features.map((feature, index) => (
            <View style={styles.feature} key={index}>
              <Text style={styles.check}>✓</Text>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        <View style={styles.account}>
          <Text style={styles.accountLabel}>Tài khoản</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <Pressable style={styles.button} onPress={onLogout}>
          <Text style={styles.buttonText}>ĐĂNG XUẤT</Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>JOB CONNECT MOBILE</Text>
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
    paddingTop: 55,
    paddingBottom: 28,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  logo: {
    color: colors.white,
    fontSize: 27,
    fontWeight: 'bold',
  },
  subtitle: {
    color: colors.blush,
    fontSize: 13,
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 22,
  },
  greeting: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  name: {
    color: colors.primary,
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleIcon: {
    fontSize: 35,
    marginBottom: 8,
  },
  role: {
    color: colors.primary,
    fontSize: 21,
    fontWeight: 'bold',
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 18,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  check: {
    color: colors.primaryLight,
    fontSize: 17,
    fontWeight: 'bold',
    marginRight: 10,
  },
  featureText: {
    color: colors.text,
    fontSize: 14,
  },
  account: {
    marginTop: 18,
    marginBottom: 18,
  },
  accountLabel: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  email: {
    color: colors.text,
    fontSize: 14,
    marginTop: 4,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  footer: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 10,
    letterSpacing: 2,
    paddingBottom: 15,
  },
});