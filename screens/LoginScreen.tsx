import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useXionAuth, XionAccount } from '../services/xionAuth';
import { MeloFanLogo } from '../components/MeloFanLogo';

interface LoginScreenProps {
  navigation: any;
  onLogin: (account: XionAccount) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation, onLogin }) => {
  const [loading, setLoading] = useState(false);
  const { account, isConnected, connect } = useXionAuth();

  useEffect(() => {
    // Check if already connected
    if (isConnected && account) {
      onLogin(account);
      navigation.replace('Main');
    }
  }, [isConnected, account]);

  const handleConnect = async () => {
    setLoading(true);
    try {
      const connectedAccount = await connect();
      onLogin(connectedAccount);
      navigation.replace('Main');
    } catch (error) {
      console.error('XION connection failed:', error);
      Alert.alert('Connection Failed', 'Failed to connect to XION. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B73FF" />
        <Text style={styles.loadingText}>Connecting to XION...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MeloFanLogo size={120} />
        <Text style={styles.title}>MeloFan Leaderboard</Text>
        <Text style={styles.subtitle}>
          Prove your music fandom with privacy-preserving zkTLS proofs
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.features}>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🎵</Text>
            <Text style={styles.featureText}>Connect Spotify listening data</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🎫</Text>
            <Text style={styles.featureText}>Verify concert attendance</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🏆</Text>
            <Text style={styles.featureText}>Compete on the leaderboard</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🔒</Text>
            <Text style={styles.featureText}>Privacy-preserving proofs</Text>
          </View>
        </View>

        <View style={styles.loginSection}>
          <Text style={styles.loginTitle}>Connect to XION</Text>
          <Text style={styles.loginSubtitle}>
            No wallet needed - abstracted account authentication
          </Text>

          <TouchableOpacity
            style={[styles.loginButton, styles.connectButton]}
            onPress={handleConnect}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>Connect with XION</Text>
            )}
          </TouchableOpacity>

          <View style={styles.featureList}>
            <Text style={styles.featureItem}>✅ Email/Social login</Text>
            <Text style={styles.featureItem}>✅ No crypto wallet required</Text>
            <Text style={styles.featureItem}>✅ Gasless transactions</Text>
            <Text style={styles.featureItem}>✅ Enhanced security</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By logging in, you agree to participate in the MeloFan community
          </Text>
          <Text style={styles.privacyText}>
            🔐 Your data stays private with zero-knowledge proofs
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B73FF',
    fontWeight: '500',
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 24,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  features: {
    marginBottom: 48,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 16,
    width: 32,
  },
  featureText: {
    fontSize: 16,
    color: '#374151',
    flex: 1,
  },
  loginSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    textAlign: 'center',
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  connectButton: {
    backgroundColor: '#6B73FF',
    marginBottom: 24,
  },
  featureList: {
    paddingTop: 16,
  },
  featureItem: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    paddingLeft: 8,
  },
  loginButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  privacyText: {
    fontSize: 12,
    color: '#059669',
    textAlign: 'center',
    fontWeight: '500',
  },
});