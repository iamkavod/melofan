import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
  Alert,
} from 'react-native';
import { xionContractService, LeaderboardEntry } from '../services/xionContract';
import { XionAccount } from '../services/xionAuth';

interface LeaderboardScreenProps {
  navigation: any;
  userAccount: XionAccount;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ 
  navigation, 
  userAccount 
}) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [stats, setStats] = useState({
    totalProofs: 0,
    verifiedProofs: 0,
    averageScore: 0,
  });

  useEffect(() => {
    loadLeaderboard();
    loadUserRank();
    loadStats();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const response = await xionContractService.queryLeaderboard(50);
      setLeaderboard(response.entries);
      setTotalUsers(response.total_users);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
      Alert.alert('Error', 'Failed to load leaderboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadUserRank = async () => {
    if (!userAccount?.bech32Address) return;
    
    try {
      const response = await xionContractService.queryUserRank(userAccount.bech32Address);
      setUserRank(response.rank);
    } catch (error) {
      console.error('Failed to load user rank:', error);
    }
  };

  const loadStats = async () => {
    try {
      const response = await xionContractService.queryStats();
      setStats({
        totalProofs: response.total_proofs,
        verifiedProofs: response.verified_proofs,
        averageScore: response.average_score,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      loadLeaderboard(),
      loadUserRank(),
      loadStats(),
    ]);
    setRefreshing(false);
  }, []);

  const handleUpdateLeaderboard = async () => {
    try {
      setLoading(true);
      await xionContractService.updateLeaderboard();
      await loadLeaderboard();
      Alert.alert('Success', 'Leaderboard rankings updated!');
    } catch (error) {
      console.error('Failed to update leaderboard:', error);
      Alert.alert('Error', 'Failed to update leaderboard rankings');
    } finally {
      setLoading(false);
    }
  };

  const getRankColor = (rank: number): string => {
    switch (rank) {
      case 1: return '#FFD700'; // Gold
      case 2: return '#C0C0C0'; // Silver
      case 3: return '#CD7F32'; // Bronze
      default: return '#6B7280';
    }
  };

  const getRankIcon = (rank: number): string => {
    switch (rank) {
      case 1: return '👑';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '⭐';
    }
  };

  const formatAddress = (address: string): string => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const renderLeaderboardItem = ({ item }: { item: LeaderboardEntry }) => (
    <View style={[
      styles.leaderboardItem,
      item.rank <= 3 && styles.topThreeItem
    ]}>
      <View style={styles.rankSection}>
        <Text style={[styles.rankIcon, { color: getRankColor(item.rank) }]}>
          {getRankIcon(item.rank)}
        </Text>
        <Text style={[styles.rank, { color: getRankColor(item.rank) }]}>
          #{item.rank}
        </Text>
      </View>
      
      <View style={styles.userInfo}>
        <Text style={styles.userAddress}>{formatAddress(item.userAddress)}</Text>
        <View style={styles.scoreRow}>
          <Text style={styles.score}>{item.totalScore.toLocaleString()} pts</Text>
          {item.badgesCount > 0 && (
            <View style={styles.badgeIndicator}>
              <Text style={styles.badgeText}>🏆 {item.badgesCount}</Text>
            </View>
          )}
        </View>
      </View>
      
      {item.userAddress === userAccount?.bech32Address && (
        <View style={styles.youIndicator}>
          <Text style={styles.youText}>YOU</Text>
        </View>
      )}
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>MeloFan Leaderboard</Text>
      
      {userRank && (
        <View style={styles.userRankCard}>
          <Text style={styles.userRankTitle}>Your Rank</Text>
          <View style={styles.userRankContent}>
            <Text style={styles.userRankNumber}>#{userRank}</Text>
            <Text style={styles.userRankTotal}>of {totalUsers}</Text>
          </View>
        </View>
      )}
      
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.totalProofs}</Text>
          <Text style={styles.statLabel}>Total Proofs</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.verifiedProofs}</Text>
          <Text style={styles.statLabel}>Verified</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.averageScore}</Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalUsers}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.updateButton}
        onPress={handleUpdateLeaderboard}
        disabled={loading}
      >
        <Text style={styles.updateButtonText}>
          🔄 Update Rankings
        </Text>
      </TouchableOpacity>
    </View>
  );

  if (loading && leaderboard.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B73FF" />
        <Text style={styles.loadingText}>Loading leaderboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={leaderboard}
        renderItem={renderLeaderboardItem}
        keyExtractor={(item) => item.userAddress}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
      
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigation.navigate('Verification')}
      >
        <Text style={styles.floatingButtonText}>+ Add Proof</Text>
      </TouchableOpacity>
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
  listContainer: {
    paddingBottom: 100,
  },
  header: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1C1C1E',
    textAlign: 'center',
    marginBottom: 24,
  },
  userRankCard: {
    backgroundColor: '#6B73FF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  userRankTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginBottom: 8,
  },
  userRankContent: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  userRankNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userRankTotal: {
    fontSize: 16,
    color: '#A5B4FC',
    marginLeft: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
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
  leaderboardItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  topThreeItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  rankSection: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 60,
  },
  rankIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  rank: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userAddress: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  score: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  badgeIndicator: {
    marginLeft: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  youIndicator: {
    backgroundColor: '#6B73FF',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  youText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#6B73FF',
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});