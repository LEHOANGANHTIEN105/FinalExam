import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';

import api from './src/api/api';
import colors from './src/theme/colors';

import AuthNavigator from './src/navigation/AuthNavigator';
import CandidateNavigator from './src/navigation/CandidateNavigator';
import RecruiterNavigator from './src/navigation/RecruiterNavigator';
import AdminNavigator from './src/navigation/AdminNavigator';
import HomeScreen from './src/screens/HomeScreen';

const TOKEN_KEY = 'job_connect_token';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // Kiểm tra phiên đăng nhập
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);

        if (token) {
          const response = await api.get('/auth/me');
          setUser(response.data.user);
        }
      } catch (error) {
        console.log(
          'Kiểm tra đăng nhập:',
          error.response?.data?.message || error.message
        );

        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } finally {
        setChecking(false);
      }
    };

    checkLogin();
  }, []);

  // Đăng nhập thành công
  const handleLogin = async (token, userData) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setUser(userData);
  };

  // Đăng xuất
  const handleLogout = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setUser(null);
  };

  if (checking) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>
          Đang kiểm tra tài khoản...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthNavigator onLogin={handleLogin} />
      ) : user.role === 'candidate' ? (
        <CandidateNavigator
          user={user}
          onLogout={handleLogout}
        />
      ) : user.role === 'recruiter' ? (
        <RecruiterNavigator
          user={user}
          onLogout={handleLogout}
        />
      ) : user.role === 'admin' ? (
        <AdminNavigator
          user={user}
          onLogout={handleLogout}
        />
      ) : (
        <AuthNavigator onLogin={handleLogin} />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.textSecondary,
    marginTop: 12,
    fontSize: 14,
  },
});