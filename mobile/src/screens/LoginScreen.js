import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import api from '../api/api';
import colors from '../theme/colors';

export default function LoginScreen({ navigation, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  
  const handleLogin = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Vui lòng nhập email và mật khẩu.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      console.log('===== LOGIN DEBUG =====');
      console.log('Email:', normalizedEmail);
      console.log('Password length:', password.length);
      console.log('API URL:', api.defaults.baseURL);

      const response = await api.post('/auth/login', {
        email: normalizedEmail,
        password: password,
      });

      console.log('HTTP Status:', response.status);
      console.log('Login success:', response.data.success);

      const { token, user } = response.data;

      if (!token || !user) {
        setError('Dữ liệu đăng nhập không hợp lệ.');
        return;
      }

      console.log('Login role:', user.role);
      console.log('===== USER OBJECT DEBUG =====');
      console.log('User keys:', Object.keys(user));
      console.log('user.id:', user.id);
      console.log('user._id:', user._id);
      console.log('user.fullName:', user.fullName);
      console.log('User object:', JSON.stringify(user, null, 2));

      await onLogin(token, user);
    } catch (err) {
      console.log('===== LOGIN ERROR =====');
      console.log('HTTP Status:', err.response?.status);
      console.log('Server message:', err.response?.data?.message);
      console.log('Request URL:', err.config?.url);

      setError(
        err.response?.data?.message ||
        'Không thể kết nối máy chủ. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}>JC</Text>
          </View>

          <Text style={styles.logo}>Job Connect</Text>

          <Text style={styles.subtitle}>
            Kết nối cơ hội - Kiến tạo tương lai
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Chào mừng trở lại!</Text>

          <Text style={styles.description}>
            Đăng nhập để tiếp tục sử dụng Job Connect.
          </Text>

          <Text style={styles.label}>Email</Text>

          <TextInput
            style={styles.input}
            placeholder="Nhập địa chỉ email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Mật khẩu</Text>

          <TextInput
            style={styles.input}
            placeholder="Nhập mật khẩu"
            placeholderTextColor={colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
          />

          {error ? (
            <Text style={styles.error}>{error}</Text>
          ) : null}

          <Pressable
            style={[
              styles.button,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>ĐĂNG NHẬP</Text>
            )}
          </Pressable>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
              Chưa có tài khoản?
            </Text>

            <Pressable
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.registerLink}> Đăng ký ngay</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>
          JOB CONNECT MOBILE
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoBox: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoIcon: {
    color: colors.white,
    fontSize: 25,
    fontWeight: 'bold',
  },
  logo: {
    color: colors.primary,
    fontSize: 29,
    fontWeight: 'bold',
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 7,
    fontSize: 13,
  },
  card: {
    backgroundColor: colors.cream,
    padding: 23,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  description: {
    color: colors.textSecondary,
    marginTop: 9,
    marginBottom: 25,
    lineHeight: 21,
  },
  label: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },
  error: {
    color: colors.danger,
    marginTop: 14,
    fontSize: 13,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 15,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 23,
    flexWrap: 'wrap',
  },
  registerText: {
    color: colors.textSecondary,
  },
  registerLink: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: colors.primaryLight,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 28,
  },
});