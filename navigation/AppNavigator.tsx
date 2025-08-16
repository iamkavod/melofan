import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Screens
import { LoginScreen } from '../screens/LoginScreen';
import { LeaderboardScreen } from '../screens/LeaderboardScreen';
import { VerificationScreen } from '../screens/VerificationScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

// Services
import { xionAuth, XionAccount } from '../services/xionAuth';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

interface AppNavigatorProps {}

const TabNavigator: React.FC<{ userAccount: XionAccount }> = ({ userAccount }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6B73FF',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 88,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#6B73FF',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen
        name="Leaderboard"
        options={{
          tabBarIcon: ({ color, size }) => (
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: size, color }}>🏆</Text>
            </View>
          ),
          title: 'Leaderboard',
        }}
      >
        {(props) => <LeaderboardScreen {...props} userAccount={userAccount} />}
      </Tab.Screen>
      
      <Tab.Screen
        name="Verification"
        options={{
          tabBarIcon: ({ color, size }) => (
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: size, color }}>🔒</Text>
            </View>
          ),
          title: 'Verify Fandom',
        }}
      >
        {(props) => <VerificationScreen {...props} userAccount={userAccount} />}
      </Tab.Screen>
      
      <Tab.Screen
        name="Profile"
        options={{
          tabBarIcon: ({ color, size }) => (
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: size, color }}>👤</Text>
            </View>
          ),
          title: 'Profile',
        }}
      >
        {(props) => <ProfileScreen {...props} userAccount={userAccount} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC<AppNavigatorProps> = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userAccount, setUserAccount] = useState<XionAccount | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Check for existing stored account
      const existingAccount = await xionAuth.getStoredAccount();
      if (existingAccount) {
        setUserAccount(existingAccount);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (account: XionAccount) => {
    setUserAccount(account);
  };

  const handleLogout = async () => {
    try {
      await xionAuth.logout();
      setUserAccount(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B73FF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userAccount ? (
          <Stack.Screen name="Main">
            {(props: any) => <TabNavigator {...props} userAccount={userAccount} />}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Login">
            {(props: any) => <LoginScreen {...props} onLogin={handleLogin} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
});