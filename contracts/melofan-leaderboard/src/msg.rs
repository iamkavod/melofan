use cosmwasm_schema::{cw_serde, QueryResponses};
use cosmwasm_std::Addr;

use crate::state::{FanProfile, LeaderboardEntry, ZKProofRecord};

#[cw_serde]
pub struct InstantiateMsg {
    pub nft_contract: Option<String>,
    pub min_score_for_badge: u64,
}

#[cw_serde]
pub enum ExecuteMsg {
    /// Submit a zero-knowledge proof for verification
    SubmitZKProof {
        proof_id: String,
        proof_type: String,
        verification_hash: String,
        statement: String,
        score_value: u64,
    },
    /// Verify a submitted proof (only owner can call)
    VerifyProof {
        proof_id: String,
    },
    /// Update user's fan profile based on verified proofs
    UpdateFanProfile {},
    /// Mint NFT badge for qualified users
    MintBadge {
        user: String,
        badge_type: String,
    },
    /// Update contract configuration (only owner)
    UpdateConfig {
        nft_contract: Option<String>,
        min_score_for_badge: Option<u64>,
    },
    /// Recalculate leaderboard rankings
    UpdateLeaderboard {},
}

#[cw_serde]
#[derive(QueryResponses)]
pub enum QueryMsg {
    /// Get contract configuration
    #[returns(ConfigResponse)]
    Config {},
    /// Get fan profile by address
    #[returns(FanProfileResponse)]
    FanProfile { user: String },
    /// Get leaderboard (top N users)
    #[returns(LeaderboardResponse)]
    Leaderboard { limit: Option<u32> },
    /// Get user's rank
    #[returns(RankResponse)]
    UserRank { user: String },
    /// Get proof details
    #[returns(ProofResponse)]
    Proof { proof_id: String },
    /// Get all proofs for a user
    #[returns(UserProofsResponse)]
    UserProofs { user: String },
    /// Get leaderboard statistics
    #[returns(StatsResponse)]
    Stats {},
}

// Response types
#[cw_serde]
pub struct ConfigResponse {
    pub owner: Addr,
    pub nft_contract: Option<Addr>,
    pub min_score_for_badge: u64,
}

#[cw_serde]
pub struct FanProfileResponse {
    pub profile: Option<FanProfile>,
}

#[cw_serde]
pub struct LeaderboardResponse {
    pub entries: Vec<LeaderboardEntry>,
    pub total_users: u64,
}

#[cw_serde]
pub struct RankResponse {
    pub rank: Option<u64>,
    pub total_score: u64,
}

#[cw_serde]
pub struct ProofResponse {
    pub proof: Option<ZKProofRecord>,
}

#[cw_serde]
pub struct UserProofsResponse {
    pub proofs: Vec<ZKProofRecord>,
}

#[cw_serde]
pub struct StatsResponse {
    pub total_users: u64,
    pub total_proofs: u64,
    pub verified_proofs: u64,
    pub total_badges_minted: u64,
    pub average_score: u64,
}