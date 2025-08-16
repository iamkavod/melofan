import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Switch,
} from 'react-native';
import { spotifyService, SpotifyListeningStats } from '../services/spotifyApi';
import { ticketmasterService, UserAttendanceRecord } from '../services/ticketmasterApi';
import { zkTLSService } from '../services/zkTLSService';
import { xionContractService } from '../services/xionContract';
import { XionAccount } from '../services/xionAuth';

interface VerificationScreenProps {
  navigation: any;
  userAccount: XionAccount;
}

export const VerificationScreen: React.FC<VerificationScreenProps> = ({
  navigation,
  userAccount,
}) => {
  const [loading, setLoading] = useState(false);
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [ticketmasterConnected, setTicketmasterConnected] = useState(false);
  const [selectedProofType, setSelectedProofType] = useState<'spotify' | 'ticketmaster' | null>(null);
  const [listeningStats, setListeningStats] = useState<SpotifyListeningStats | null>(null);
  const [attendanceStats, setAttendanceStats] = useState<{
    totalEvents: number;
    uniqueArtists: number;
    favoriteVenues: string[];
    recentAttendance: UserAttendanceRecord[];
  } | null>(null);
  const [proofGeneration, setProofGeneration] = useState(false);

  useEffect(() => {
    checkConnections();
    initializeZKTLS();
  }, []);

  const initializeZKTLS = async () => {
    try {
      await zkTLSService.initialize();
    } catch (error) {
      console.error('Failed to initialize zkTLS:', error);
      Alert.alert('Error', 'Failed to initialize zero-knowledge proof system');
    }
  };

  const checkConnections = async () => {
    const spotifyAuth = await spotifyService.loadStoredTokens();
    const ticketmasterAuth = true; // Ticketmaster doesn't require OAuth for this demo
    
    setSpotifyConnected(spotifyAuth);
    setTicketmasterConnected(ticketmasterAuth);
  };

  const connectSpotify = async () => {
    try {
      setLoading(true);
      // In a real implementation, you would use the OAuth flow here
      // For demo purposes, we'll simulate the connection
      Alert.alert(
        'Spotify Connection',
        'In a real app, this would open Spotify OAuth flow. For demo purposes, we\'ll simulate connection.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Simulate Connection', 
            onPress: async () => {
              setSpotifyConnected(true);
              await loadSpotifyData();
            }
          },
        ]
      );
    } catch (error) {
      console.error('Spotify connection failed:', error);
      Alert.alert('Error', 'Failed to connect to Spotify');
    } finally {
      setLoading(false);
    }
  };

  const loadSpotifyData = async () => {
    try {
      // Simulate loading Spotify data
      const mockStats = {
        topArtists: [
          { 
            id: '1', 
            name: 'Taylor Swift', 
            popularity: 95,
            genres: ['Pop', 'Country'],
            followers: { total: 50000000 },
            images: [{ url: 'https://example.com/taylor.jpg' }]
          },
          { 
            id: '2', 
            name: 'The Beatles', 
            popularity: 90,
            genres: ['Rock', 'Pop'],
            followers: { total: 30000000 },
            images: [{ url: 'https://example.com/beatles.jpg' }]
          },
          { 
            id: '3', 
            name: 'Drake', 
            popularity: 88,
            genres: ['Hip-Hop', 'Rap'],
            followers: { total: 40000000 },
            images: [{ url: 'https://example.com/drake.jpg' }]
          },
        ],
        totalPlaytime: 500000000, // milliseconds
        favoriteGenres: ['Pop', 'Rock', 'Hip-Hop'],
        topArtistPlaytime: {
          '1': 200000000,
          '2': 150000000,
          '3': 100000000,
        },
      };
      setListeningStats(mockStats);
    } catch (error) {
      console.error('Failed to load Spotify data:', error);
    }
  };

  const loadTicketmasterData = async () => {
    try {
      const mockAttendance = await ticketmasterService.getUserEventHistory('user@example.com');
      const stats = await ticketmasterService.generateAttendanceStats('user@example.com');
      setAttendanceStats(stats);
    } catch (error) {
      console.error('Failed to load Ticketmaster data:', error);
    }
  };

  const generateSpotifyProof = async () => {
    if (!listeningStats) {
      Alert.alert('Error', 'Please load Spotify data first');
      return;
    }

    setProofGeneration(true);
    try {
      const claims = zkTLSService.generateSpotifyFanClaims(listeningStats, 'Taylor Swift');
      
      if (claims.length === 0) {
        Alert.alert('No Claims Available', 'No qualifying fan claims found for Taylor Swift');
        return;
      }

      // Generate proof for the first available claim
      const claim = claims[0];
      const proof = await zkTLSService.generateSpotifyListeningProof(
        listeningStats,
        claim,
        userAccount.bech32Address
      );

      // Submit proof to smart contract
      await xionContractService.submitZKProof({
        proofId: proof.proof_id,
        proofType: proof.proof_type,
        verificationHash: proof.verification_hash,
        statement: claim.statement,
        scoreValue: Math.floor(claim.actualValue),
      });

      Alert.alert(
        'Proof Generated!',
        `Successfully created proof: "${claim.statement}"\n\nProof ID: ${proof.proof_id.slice(0, 8)}...`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Failed to generate Spotify proof:', error);
      Alert.alert('Error', 'Failed to generate zero-knowledge proof');
    } finally {
      setProofGeneration(false);
    }
  };

  const generateTicketmasterProof = async () => {
    if (!attendanceStats) {
      await loadTicketmasterData();
    }

    setProofGeneration(true);
    try {
      const mockAttendance = await ticketmasterService.getUserEventHistory('user@example.com');
      const claims = zkTLSService.generateTicketmasterFanClaims(mockAttendance, 'Taylor Swift');
      
      if (claims.length === 0) {
        Alert.alert('No Claims Available', 'No qualifying attendance claims found');
        return;
      }

      const claim = claims[0];
      const proof = await zkTLSService.generateTicketmasterAttendanceProof(
        mockAttendance,
        claim,
        userAccount.bech32Address
      );

      await xionContractService.submitZKProof({
        proofId: proof.proof_id,
        proofType: proof.proof_type,
        verificationHash: proof.verification_hash,
        statement: claim.statement,
        scoreValue: claim.attendanceCount * 10, // 10 points per event
      });

      Alert.alert(
        'Proof Generated!',
        `Successfully created proof: "${claim.statement}"\n\nProof ID: ${proof.proof_id.slice(0, 8)}...`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Failed to generate Ticketmaster proof:', error);
      Alert.alert('Error', 'Failed to generate zero-knowledge proof');
    } finally {
      setProofGeneration(false);
    }
  };

  const showPrivacyInfo = () => {
    Alert.alert(
      'Privacy Protection',
      zkTLSService.getPrivacyExplanation(),
      [{ text: 'Got it!', style: 'default' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Verify Your Fandom</Text>
        <Text style={styles.subtitle}>
          Generate privacy-preserving proofs of your music engagement
        </Text>
        
        <TouchableOpacity style={styles.privacyButton} onPress={showPrivacyInfo}>
          <Text style={styles.privacyButtonText}>🔒 How Privacy Works</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎵 Spotify Integration</Text>
        <View style={styles.connectionCard}>
          <View style={styles.connectionHeader}>
            <Text style={styles.connectionTitle}>Spotify Listening Data</Text>
            <View style={styles.statusIndicator}>
              <View style={[
                styles.statusDot,
                { backgroundColor: spotifyConnected ? '#10B981' : '#EF4444' }
              ]} />
              <Text style={styles.statusText}>
                {spotifyConnected ? 'Connected' : 'Not Connected'}
              </Text>
            </View>
          </View>
          
          <Text style={styles.connectionDescription}>
            Prove your top artist listening stats without revealing your full music history
          </Text>
          
          {!spotifyConnected ? (
            <TouchableOpacity
              style={[styles.actionButton, styles.connectButton]}
              onPress={connectSpotify}
              disabled={loading}
            >
              <Text style={styles.connectButtonText}>
                {loading ? 'Connecting...' : 'Connect Spotify'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View>
              {listeningStats && (
                <View style={styles.dataPreview}>
                  <Text style={styles.dataTitle}>Data Preview:</Text>
                  <Text style={styles.dataText}>
                    • Top Artist: {listeningStats.topArtists[0]?.name}
                  </Text>
                  <Text style={styles.dataText}>
                    • Total Listening: {Math.floor(listeningStats.totalPlaytime / (1000 * 60 * 60))} hours
                  </Text>
                  <Text style={styles.dataText}>
                    • Favorite Genres: {listeningStats.favoriteGenres.slice(0, 2).join(', ')}
                  </Text>
                </View>
              )}
              
              <TouchableOpacity
                style={[styles.actionButton, styles.generateButton]}
                onPress={generateSpotifyProof}
                disabled={proofGeneration}
              >
                {proofGeneration ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.generateButtonText}>Generate Spotify Proof</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎫 Ticketmaster Integration</Text>
        <View style={styles.connectionCard}>
          <View style={styles.connectionHeader}>
            <Text style={styles.connectionTitle}>Concert Attendance</Text>
            <View style={styles.statusIndicator}>
              <View style={[
                styles.statusDot,
                { backgroundColor: ticketmasterConnected ? '#10B981' : '#EF4444' }
              ]} />
              <Text style={styles.statusText}>
                {ticketmasterConnected ? 'Connected' : 'Not Connected'}
              </Text>
            </View>
          </View>
          
          <Text style={styles.connectionDescription}>
            Prove your concert attendance without revealing specific event details
          </Text>
          
          {attendanceStats && (
            <View style={styles.dataPreview}>
              <Text style={styles.dataTitle}>Attendance Stats:</Text>
              <Text style={styles.dataText}>
                • Total Events: {attendanceStats.totalEvents}
              </Text>
              <Text style={styles.dataText}>
                • Unique Artists: {attendanceStats.uniqueArtists}
              </Text>
              <Text style={styles.dataText}>
                • Favorite Venues: {attendanceStats.favoriteVenues.slice(0, 2).join(', ')}
              </Text>
            </View>
          )}
          
          <TouchableOpacity
            style={[styles.actionButton, styles.generateButton]}
            onPress={generateTicketmasterProof}
            disabled={proofGeneration}
          >
            {proofGeneration ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.generateButtonText}>Generate Attendance Proof</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🔐 All proofs are generated locally and use zero-knowledge cryptography to protect your privacy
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 16,
  },
  privacyButton: {
    backgroundColor: '#EDF2F7',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  privacyButtonText: {
    fontSize: 14,
    color: '#4A5568',
    fontWeight: '500',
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
  connectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  connectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  connectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  connectionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  dataPreview: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  dataTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  dataText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  actionButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  connectButton: {
    backgroundColor: '#1DB954',
  },
  connectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  generateButton: {
    backgroundColor: '#6B73FF',
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600',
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