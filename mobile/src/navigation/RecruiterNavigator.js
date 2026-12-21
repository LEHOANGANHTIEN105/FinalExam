import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import colors from '../theme/colors';

import RecruiterHomeScreen from '../screens/recruiter/RecruiterHomeScreen';
import RecruiterJobsScreen from '../screens/recruiter/RecruiterJobsScreen';
import RecruiterApplicationsScreen from '../screens/recruiter/RecruiterApplicationsScreen';
import RecruiterInterviewsScreen from '../screens/recruiter/RecruiterInterviewsScreen';
import RecruiterProfileScreen from '../screens/recruiter/RecruiterProfileScreen';
import RecruiterJobFormScreen from '../screens/recruiter/RecruiterJobFormScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function RecruiterTabs({ user, onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#9A858D',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E8D9DD',
          height: 62,
          paddingBottom: 7,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';

          if (route.name === 'Tổng quan') iconName = 'grid-outline';
          if (route.name === 'Tin tuyển dụng') iconName = 'briefcase-outline';
          if (route.name === 'Ứng viên') iconName = 'people-outline';
          if (route.name === 'Phỏng vấn') iconName = 'calendar-outline';
          if (route.name === 'Cá nhân') iconName = 'person-outline';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Tổng quan" options={{ title: 'Tổng quan' }}>
        {(props) => (
          <RecruiterHomeScreen
            {...props}
            user={user}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="Tin tuyển dụng"
        options={{ title: 'Tin tuyển dụng' }}
      >
        {(props) => <RecruiterJobsScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen name="Ứng viên" options={{ title: 'Ứng viên' }}>
        {(props) => <RecruiterApplicationsScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen name="Phỏng vấn" options={{ title: 'Phỏng vấn' }}>
        {(props) => <RecruiterInterviewsScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen name="Cá nhân" options={{ title: 'Tài khoản' }}>
        {(props) => (
          <RecruiterProfileScreen
            {...props}
            user={user}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function RecruiterNavigator({ user, onLogout }) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerBackTitle: 'Quay lại',
      }}
    >
      <Stack.Screen
        name="RecruiterTabs"
        options={{ headerShown: false }}
      >
        {(props) => (
          <RecruiterTabs
            {...props}
            user={user}
            onLogout={onLogout}
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="RecruiterJobForm"
        component={RecruiterJobFormScreen}
        options={({ route }) => ({
          title: route.params?.jobId
            ? 'Chỉnh sửa tin tuyển dụng'
            : 'Đăng tin tuyển dụng',
        })}
      />
    </Stack.Navigator>
  );
}