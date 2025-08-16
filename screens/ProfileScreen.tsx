import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { xionAuth, XionAccount } from '../services/xionAuth';
import { xionContractService, FanProfile } from '../services/xionContract';
import { zkTLSService, ZKProof } from '../services/zkTLSService';

interface ProfileScreenProps {
  navigation: any;
  userAccount: XionAccount;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  navigation,
  userAccount,
}) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<FanProfile | null>(null);
  const [proofs, setProofs] = useState<ZKProof[]>([]);
  const [nftTokens, setNftTokens] = useState<string[]>([]);
  const [badgeEligibility, setBadgeEligibility] = useState<{
    eligible: boolean;
    requiredScore: number;
    currentScore: number;
    badges: string[];
  } | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      await Promise.all([
        loadUserProfile(),
        loadUserProofs(),
        loadNFTTokens(),
        checkBadgeEligibility(),
      ]);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserProfile = async () => {
    try {
      const response = await xionContractService.queryFanProfile(userAccount.bech32Address);
      setProfile(response.profile);
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  };

  const loadUserProofs = async () => {
    try {
      const userProofs = await xionContractService.queryUserProofs(userAccount.bech32Address);
      const storedProofs = await zkTLSService.getStoredProofs();
      setProofs([...userProofs, ...storedProofs]);
    } catch (error) {
      console.error('Failed to load proofs:', error);
    }
  };

  const loadNFTTokens = async () => {
    try {
      const tokens = await xionContractService.queryNFTTokens(userAccount.bech32Address);
      setNftTokens(tokens);
    } catch (error) {
      console.error('Failed to load NFT tokens:', error);
    }
  };

  const checkBadgeEligibility = async () => {
    try {
      const eligibility = await xionContractService.checkBadgeEligibility(userAccount.bech32Address);
      setBadgeEligibility(eligibility);
    } catch (error) {
      console.error('Failed to check badge eligibility:', error);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      await xionContractService.updateFanProfile();
      await loadProfile();
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleMintBadge = async (badgeType: string) => {
    try {
      setLoading(true);
      await xionContractService.mintBadge(userAccount.bech32Address, badgeType);
      await loadProfile();
      Alert.alert('Success', `${badgeType} badge minted successfully!`);
    } catch (error) {
      console.error('Failed to mint badge:', error);
      Alert.alert('Error', 'Failed to mint badge');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            try {
              await xionAuth.logout();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              console.error('Logout failed:', error);
            }
          }
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  const formatAddress = (address: string): string => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const getProofStatusColor = (verified: boolean): string => {
    return verified ? '#10B981' : '#F59E0B';
  };

  const getProofStatusText = (verified: boolean): string => {
    return verified ? 'Verified' : 'Pending';
  };

  if (loading && !profile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B73FF" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View style={styles.accountCard}>
          <Text style={styles.accountTitle}>XION Account</Text>
          <Text style={styles.accountAddress}>{formatAddress(userAccount.bech32Address)}</Text>
          <Text style={styles.accountType}>Abstracted Account (No Wallet Required)</Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {profile && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 Fan Profile</Text>
          <View style={styles.profileCard}>
            <View style={styles.scoreGrid}>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreValue}>{profile.total_score}</Text>
                <Text style={styles.scoreLabel}>Total Score</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreValue}>{profile.spotify_score}</Text>
                <Text style={styles.scoreLabel}>Spotify Points</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreValue}>{profile.ticketmaster_score}</Text>
                <Text style={styles.scoreLabel}>Concert Points</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreValue}>{profile.rank || 'N/A'}</Text>
                <Text style={styles.scoreLabel}>Rank</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateProfile}
              disabled={loading}
            >
              <Text style={styles.updateButtonText}>
                {loading ? 'Updating...' : '🔄 Update Profile'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔒 Zero-Knowledge Proofs</Text>
        {proofs.length > 0 ? (
          proofs.map((proof, index) => (
            <View key={proof.proof_id || proof.id || index} style={styles.proofCard}>
              <View style={styles.proofHeader}>
                <Text style={styles.proofType}>
                  {proof.proof_type || proof.claimType}
                </Text>
                <View style={[
                  styles.proofStatus,
                  { backgroundColor: getProofStatusColor(proof.verified || false) }
                ]}>
                  <Text style={styles.proofStatusText}>
                    {getProofStatusText(proof.verified || false)}
                  </Text>
                </View>
              </View>
              <Text style={styles.proofStatement}>
                {proof.statement || proof.metadata?.statement}
              </Text>
              <Text style={styles.proofId}>
                ID: {(proof.proof_id || proof.id || '').slice(0, 16)}...
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No proofs generated yet</Text>
            <TouchableOpacity
              style={styles.generateProofButton}
              onPress={() => navigation.navigate('Verification')}
            >
              <Text style={styles.generateProofText}>Generate Your First Proof</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏅 NFT Badges</Text>
        {badgeEligibility && (
          <View style={styles.badgeEligibilityCard}>
            <Text style={styles.badgeEligibilityTitle}>Badge Eligibility</Text>
            <Text style={styles.badgeEligibilityText}>
              Current Score: {badgeEligibility.currentScore} / {badgeEligibility.requiredScore} required
            </Text>
            {badgeEligibility.eligible && badgeEligibility.badges.length > 0 && (
              <View style={styles.availableBadges}>
                <Text style={styles.availableBadgesTitle}>Available Badges:</Text>
                {badgeEligibility.badges.map((badge: string) => (
                  <TouchableOpacity
                    key={badge}
                    style={styles.mintBadgeButton}
                    onPress={() => handleMintBadge(badge)}
                  >
                    <Text style={styles.mintBadgeText}>Mint {badge.replace('_', ' ')} Badge</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {nftTokens.length > 0 ? (
          <View style={styles.badgeGrid}>
            {nftTokens.map((tokenId) => (
              <View key={tokenId} style={styles.badgeItem}>
                <Text style={styles.badgeIcon}>🏆</Text>
                <Text style={styles.badgeText}>Badge #{tokenId}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No badges earned yet</Text>
            <Text style={styles.emptySubtext}>
              Generate proofs and climb the leaderboard to earn badges!
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🔐 Your privacy is protected by zero-knowledge cryptography
        </Text>
      </View>
    </ScrollView>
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
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  accountCard: {
    backgroundColor: '#6B73FF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  accountTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginBottom: 8,
  },
  accountAddress: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  accountType: {
    fontSize: 14,
    color: '#A5B4FC',
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  scoreGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  scoreItem: {
    alignItems: 'center',
    flex: 1,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  updateButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  proofCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  proofHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  proofType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B73FF',
    textTransform: 'capitalize',
  },
  proofStatus: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  proofStatusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  proofStatement: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    lineHeight: 20,
  },
  proofId: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'monospace',
  },
  badgeEligibilityCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  badgeEligibilityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 8,
  },
  badgeEligibilityText: {
    fontSize: 14,
    color: '#A16207',
    marginBottom: 12,
  },
  availableBadges: {
    marginTop: 8,
  },
  availableBadgesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 8,
  },
  mintBadgeButton: {
    backgroundColor: '#F59E0B',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    alignItems: 'center',
  },
  mintBadgeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  badgeItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  badgeIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  generateProofButton: {
    backgroundColor: '#6B73FF',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  generateProofText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  footer: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
});