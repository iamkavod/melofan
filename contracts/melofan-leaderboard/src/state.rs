use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use cosmwasm_std::Addr;
use cw_storage_plus::{Item, Map};

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, JsonSchema)]
pub struct Config {
    pub owner: Addr,
    pub nft_contract: Option<Addr>,
    pub min_score_for_badge: u64,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, JsonSchema)]
pub struct FanProfile {
    pub user_address: Addr,
    pub total_score: u64,
    pub spotify_score: u64,
    pub ticketmaster_score: u64,
    pub verified_proofs: Vec<String>, // proof IDs
    pub badges_earned: Vec<String>,   // NFT token IDs
    pub last_updated: u64,
    pub rank: Option<u64>,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, JsonSchema)]
pub struct ZKProofRecord {
    pub proof_id: String,
    pub user_address: Addr,
    pub proof_type: String, // "spotify_listening" or "ticketmaster_attendance"
    pub verification_hash: String,
    pub statement: String,
    pub score_value: u64,
    pub verified: bool,
    pub timestamp: u64,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, JsonSchema)]
pub struct LeaderboardEntry {
    pub rank: u64,
    pub user_address: Addr,
    pub total_score: u64,
    pub badges_count: u64,
}

pub const CONFIG: Item<Config> = Item::new("config");
pub const FAN_PROFILES: Map<&Addr, FanProfile> = Map::new("fan_profiles");
pub const ZK_PROOFS: Map<&str, ZKProofRecord> = Map::new("zk_proofs");
pub const LEADERBOARD_SIZE: Item<u64> = Item::new("leaderboard_size");