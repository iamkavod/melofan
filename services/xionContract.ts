import { xionAuth } from './xionAuth';
import { CosmWasmClient } from '@cosmjs/cosmwasm-stargate';

// Contract addresses - these will be set after deployment
const LEADERBOARD_CONTRACT_ADDRESS = process.env.EXPO_PUBLIC_LEADERBOARD_CONTRACT_ADDRESS || '';
const NFT_CONTRACT_ADDRESS = process.env.EXPO_PUBLIC_NFT_CONTRACT_ADDRESS || '';

// If no addresses are set, use placeholder ones for development
const DEFAULT_LEADERBOARD_ADDRESS = 'xion1...leaderboard';
const DEFAULT_NFT_ADDRESS = 'xion1...nft';

export interface SubmitZKProofParams {
  proofId: string;
  proofType: string;
  verificationHash: string;
  statement: string;
  scoreValue: number;
}

export interface LeaderboardEntry {
  rank: number;
  userAddress: string;
  totalScore: number;
  badgesCount: number;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  total_users: number;
}

export interface UserRankResponse {
  rank: number | null;
  total_score: number;
}

export interface StatsResponse {
  total_users: number;
  total_proofs: number;
  verified_proofs: number;
  total_badges_minted: number;
  average_score: number;
}

export interface FanProfile {
  user_address: string;
  total_score: number;
  spotify_score: number;
  ticketmaster_score: number;
  verified_proofs: string[];
  badges_earned: string[];
  last_updated: number;
  rank: number | null;
}

export class XionContractService {
  private cosmWasmClient: CosmWasmClient | null = null;
  private leaderboardContractAddress: string;
  private nftContractAddress: string;

  constructor() {
    this.leaderboardContractAddress = LEADERBOARD_CONTRACT_ADDRESS || DEFAULT_LEADERBOARD_ADDRESS;
    this.nftContractAddress = NFT_CONTRACT_ADDRESS || DEFAULT_NFT_ADDRESS;
  }

  async initialize(): Promise<void> {
    try {
      // Initialize CosmWasm client for queries
      this.cosmWasmClient = await CosmWasmClient.connect('https://rpc.testnet.xion.burnt.com');
    } catch (error) {
      console.error('Failed to initialize contract service:', error);
      throw new Error('Contract service initialization failed');
    }
  }

  // Set contract addresses after deployment
  setContractAddresses(leaderboardAddress: string, nftAddress: string) {
    this.leaderboardContractAddress = leaderboardAddress;
    this.nftContractAddress = nftAddress;
  }

  async submitZKProof(params: SubmitZKProofParams): Promise<any> {
    if (!xionAuth.isConnected()) {
      throw new Error('XION not connected');
    }

    if (!this.leaderboardContractAddress || this.leaderboardContractAddress.includes('...')) {
      throw new Error('Leaderboard contract not deployed yet. Please deploy contracts first.');
    }

    try {
      const msg = {
        submit_zk_proof: {
          proof_id: params.proofId,
          proof_type: params.proofType,
          verification_hash: params.verificationHash,
          statement: params.statement,
          score_value: params.scoreValue,
        },
      };

      return await xionAuth.executeContract(this.leaderboardContractAddress, msg);
    } catch (error) {
      console.error('Failed to submit zkTLS proof:', error);
      throw new Error('Failed to submit proof to blockchain');
    }
  }

  async updateFanProfile(): Promise<any> {
    if (!xionAuth.isConnected()) {
      throw new Error('XION not connected');
    }

    if (!this.leaderboardContractAddress || this.leaderboardContractAddress.includes('...')) {
      throw new Error('Leaderboard contract not deployed yet. Please deploy contracts first.');
    }

    try {
      const msg = {
        update_fan_profile: {},
      };

      return await xionAuth.executeContract(this.leaderboardContractAddress, msg);
    } catch (error) {
      console.error('Failed to update fan profile:', error);
      throw new Error('Failed to update profile on blockchain');
    }
  }

  async updateLeaderboard(): Promise<any> {
    if (!xionAuth.isConnected()) {
      throw new Error('XION not connected');
    }

    if (!this.leaderboardContractAddress || this.leaderboardContractAddress.includes('...')) {
      throw new Error('Leaderboard contract not deployed yet. Please deploy contracts first.');
    }

    try {
      const msg = {
        update_leaderboard: {},
      };

      return await xionAuth.executeContract(this.leaderboardContractAddress, msg);
    } catch (error) {
      console.error('Failed to update leaderboard:', error);
      throw new Error('Failed to update leaderboard on blockchain');
    }
  }

  async queryLeaderboard(limit: number = 50): Promise<LeaderboardResponse> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        leaderboard: { limit },
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.leaderboardContractAddress,
        queryMsg
      );

      return result;
    } catch (error) {
      console.error('Failed to query leaderboard:', error);
      throw new Error('Failed to fetch leaderboard data');
    }
  }

  async queryUserRank(userAddress: string): Promise<UserRankResponse> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        user_rank: { user: userAddress },
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.leaderboardContractAddress,
        queryMsg
      );

      return result;
    } catch (error) {
      console.error('Failed to query user rank:', error);
      throw new Error('Failed to fetch user rank');
    }
  }

  async queryFanProfile(userAddress: string): Promise<{ profile: FanProfile | null }> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        fan_profile: { user: userAddress },
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.leaderboardContractAddress,
        queryMsg
      );

      return result;
    } catch (error) {
      console.error('Failed to query fan profile:', error);
      throw new Error('Failed to fetch user profile');
    }
  }

  async queryStats(): Promise<StatsResponse> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        stats: {},
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.leaderboardContractAddress,
        queryMsg
      );

      return result;
    } catch (error) {
      console.error('Failed to query stats:', error);
      throw new Error('Failed to fetch leaderboard statistics');
    }
  }

  async queryUserProofs(userAddress: string): Promise<any[]> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        user_proofs: { user: userAddress },
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.leaderboardContractAddress,
        queryMsg
      );

      return result.proofs || [];
    } catch (error) {
      console.error('Failed to query user proofs:', error);
      throw new Error('Failed to fetch user proofs');
    }
  }

  async mintBadge(userAddress: string, badgeType: string): Promise<any> {
    if (!xionAuth.isConnected()) {
      throw new Error('XION not connected');
    }

    try {
      const msg = {
        mint_badge: {
          user: userAddress,
          badge_type: badgeType,
        },
      };

      const executeMsg = {
        typeUrl: '/cosmwasm.wasm.v1.MsgExecuteContract',
        value: {
          sender: xionAuth.getAccount()?.bech32Address,
          contract: this.leaderboardContractAddress,
          msg: Buffer.from(JSON.stringify(msg)),
          funds: [],
        },
      };

      return await xionAuth.signAndBroadcast([executeMsg]);
    } catch (error) {
      console.error('Failed to mint badge:', error);
      throw new Error('Failed to mint NFT badge');
    }
  }

  async queryNFTBalance(userAddress: string): Promise<number> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        balance: { owner: userAddress },
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.nftContractAddress,
        queryMsg
      );

      return result.count || 0;
    } catch (error) {
      console.error('Failed to query NFT balance:', error);
      return 0;
    }
  }

  async queryNFTTokens(userAddress: string): Promise<string[]> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        tokens: { 
          owner: userAddress,
          limit: 50,
        },
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.nftContractAddress,
        queryMsg
      );

      return result.tokens || [];
    } catch (error) {
      console.error('Failed to query NFT tokens:', error);
      return [];
    }
  }

  async queryNFTInfo(tokenId: string): Promise<any> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    try {
      const queryMsg = {
        nft_info: { token_id: tokenId },
      };

      const result = await this.cosmWasmClient!.queryContractSmart(
        this.nftContractAddress,
        queryMsg
      );

      return result;
    } catch (error) {
      console.error('Failed to query NFT info:', error);
      throw new Error('Failed to fetch NFT information');
    }
  }

  // Helper method to calculate potential badge eligibility
  async checkBadgeEligibility(userAddress: string): Promise<{
    eligible: boolean;
    requiredScore: number;
    currentScore: number;
    badges: string[];
  }> {
    try {
      const profile = await this.queryFanProfile(userAddress);
      const config = await this.queryConfig();

      if (!profile.profile) {
        return {
          eligible: false,
          requiredScore: config.min_score_for_badge,
          currentScore: 0,
          badges: [],
        };
      }

      const eligible = profile.profile.total_score >= config.min_score_for_badge;
      const availableBadges = this.getAvailableBadgeTypes(profile.profile);

      return {
        eligible,
        requiredScore: config.min_score_for_badge,
        currentScore: profile.profile.total_score,
        badges: availableBadges,
      };
    } catch (error) {
      console.error('Failed to check badge eligibility:', error);
      throw new Error('Failed to check badge eligibility');
    }
  }

  private async queryConfig(): Promise<any> {
    if (!this.cosmWasmClient) {
      await this.initialize();
    }

    const queryMsg = { config: {} };
    return await this.cosmWasmClient!.queryContractSmart(
      this.leaderboardContractAddress,
      queryMsg
    );
  }

  private getAvailableBadgeTypes(profile: FanProfile): string[] {
    const badges: string[] = [];

    // Spotify badges
    if (profile.spotify_score >= 50) {
      badges.push('spotify_listener');
    }
    if (profile.spotify_score >= 100) {
      badges.push('spotify_superfan');
    }

    // Ticketmaster badges
    if (profile.ticketmaster_score >= 30) {
      badges.push('concert_goer');
    }
    if (profile.ticketmaster_score >= 100) {
      badges.push('live_music_enthusiast');
    }

    // Overall badges
    if (profile.total_score >= 200) {
      badges.push('ultimate_fan');
    }

    // Filter out already earned badges
    return badges.filter(badge => !profile.badges_earned.includes(badge));
  }
}

export const xionContractService = new XionContractService();