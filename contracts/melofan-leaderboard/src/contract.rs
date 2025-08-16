#[cfg(not(feature = "library"))]
use cosmwasm_std::entry_point;
use cosmwasm_std::{
    to_binary, Binary, Deps, DepsMut, Env, MessageInfo, Response, StdResult, Order, Addr,
};
use cw2::set_contract_version;

use crate::error::ContractError;
use crate::msg::{ExecuteMsg, InstantiateMsg, QueryMsg, ConfigResponse, FanProfileResponse, 
                LeaderboardResponse, RankResponse, ProofResponse, UserProofsResponse, StatsResponse};
use crate::state::{Config, FanProfile, ZKProofRecord, LeaderboardEntry, CONFIG, FAN_PROFILES, ZK_PROOFS, LEADERBOARD_SIZE};

// version info for migration info
const CONTRACT_NAME: &str = "melofan-leaderboard";
const CONTRACT_VERSION: &str = env!("CARGO_PKG_VERSION");

#[cfg_attr(not(feature = "library"), entry_point)]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    msg: InstantiateMsg,
) -> Result<Response, ContractError> {
    let config = Config {
        owner: info.sender.clone(),
        nft_contract: msg.nft_contract.map(|addr| deps.api.addr_validate(&addr)).transpose()?,
        min_score_for_badge: msg.min_score_for_badge,
    };

    set_contract_version(deps.storage, CONTRACT_NAME, CONTRACT_VERSION)?;
    CONFIG.save(deps.storage, &config)?;
    LEADERBOARD_SIZE.save(deps.storage, &0)?;

    Ok(Response::new()
        .add_attribute("method", "instantiate")
        .add_attribute("owner", info.sender)
        .add_attribute("min_score_for_badge", msg.min_score_for_badge.to_string()))
}

#[cfg_attr(not(feature = "library"), entry_point)]
pub fn execute(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    msg: ExecuteMsg,
) -> Result<Response, ContractError> {
    match msg {
        ExecuteMsg::SubmitZKProof {
            proof_id,
            proof_type,
            verification_hash,
            statement,
            score_value,
        } => submit_zk_proof(deps, env, info, proof_id, proof_type, verification_hash, statement, score_value),
        ExecuteMsg::VerifyProof { proof_id } => verify_proof(deps, env, info, proof_id),
        ExecuteMsg::UpdateFanProfile {} => update_fan_profile(deps, env, info),
        ExecuteMsg::MintBadge { user, badge_type } => mint_badge(deps, env, info, user, badge_type),
        ExecuteMsg::UpdateConfig { nft_contract, min_score_for_badge } => 
            update_config(deps, info, nft_contract, min_score_for_badge),
        ExecuteMsg::UpdateLeaderboard {} => update_leaderboard(deps, env, info),
    }
}

pub fn submit_zk_proof(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    proof_id: String,
    proof_type: String,
    verification_hash: String,
    statement: String,
    score_value: u64,
) -> Result<Response, ContractError> {
    // Check if proof already exists
    if ZK_PROOFS.may_load(deps.storage, &proof_id)?.is_some() {
        return Err(ContractError::DuplicateProof { proof_id });
    }

    // Validate proof type
    if proof_type != "spotify_listening" && proof_type != "ticketmaster_attendance" {
        return Err(ContractError::InvalidProofType { proof_type });
    }

    let proof_record = ZKProofRecord {
        proof_id: proof_id.clone(),
        user_address: info.sender.clone(),
        proof_type,
        verification_hash,
        statement,
        score_value,
        verified: false, // Will be verified by owner later
        timestamp: env.block.time.seconds(),
    };

    ZK_PROOFS.save(deps.storage, &proof_id, &proof_record)?;

    Ok(Response::new()
        .add_attribute("method", "submit_zk_proof")
        .add_attribute("proof_id", proof_id)
        .add_attribute("user", info.sender)
        .add_attribute("score_value", score_value.to_string()))
}

pub fn verify_proof(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    proof_id: String,
) -> Result<Response, ContractError> {
    let config = CONFIG.load(deps.storage)?;
    
    // Only owner can verify proofs
    if info.sender != config.owner {
        return Err(ContractError::Unauthorized {});
    }

    let mut proof = ZK_PROOFS.load(deps.storage, &proof_id)
        .map_err(|_| ContractError::ProofNotFound { proof_id: proof_id.clone() })?;

    if proof.verified {
        return Err(ContractError::ProofAlreadyVerified { proof_id });
    }

    // In a real implementation, this would verify the zkTLS proof
    // For demo purposes, we'll mark as verified
    proof.verified = true;
    ZK_PROOFS.save(deps.storage, &proof_id, &proof)?;

    Ok(Response::new()
        .add_attribute("method", "verify_proof")
        .add_attribute("proof_id", proof_id)
        .add_attribute("verified", "true"))
}

pub fn update_fan_profile(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
) -> Result<Response, ContractError> {
    let user_address = info.sender;

    // Get all verified proofs for this user
    let proofs: Vec<ZKProofRecord> = ZK_PROOFS
        .range(deps.storage, None, None, Order::Ascending)
        .filter_map(|item| {
            match item {
                Ok((_, proof)) if proof.user_address == user_address && proof.verified => Some(proof),
                _ => None,
            }
        })
        .collect();

    let mut spotify_score = 0u64;
    let mut ticketmaster_score = 0u64;
    let mut verified_proofs = Vec::new();

    for proof in &proofs {
        verified_proofs.push(proof.proof_id.clone());
        match proof.proof_type.as_str() {
            "spotify_listening" => spotify_score += proof.score_value,
            "ticketmaster_attendance" => ticketmaster_score += proof.score_value,
            _ => {}
        }
    }

    let total_score = spotify_score + ticketmaster_score;

    let profile = FanProfile {
        user_address: user_address.clone(),
        total_score,
        spotify_score,
        ticketmaster_score,
        verified_proofs,
        badges_earned: FAN_PROFILES
            .may_load(deps.storage, &user_address)?
            .map(|p| p.badges_earned)
            .unwrap_or_default(),
        last_updated: env.block.time.seconds(),
        rank: None, // Will be calculated in update_leaderboard
    };

    FAN_PROFILES.save(deps.storage, &user_address, &profile)?;

    Ok(Response::new()
        .add_attribute("method", "update_fan_profile")
        .add_attribute("user", user_address)
        .add_attribute("total_score", total_score.to_string())
        .add_attribute("verified_proofs", proofs.len().to_string()))
}

pub fn mint_badge(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    user: String,
    badge_type: String,
) -> Result<Response, ContractError> {
    let config = CONFIG.load(deps.storage)?;
    
    // Only owner can mint badges
    if info.sender != config.owner {
        return Err(ContractError::Unauthorized {});
    }

    let user_addr = deps.api.addr_validate(&user)?;
    let mut profile = FAN_PROFILES.load(deps.storage, &user_addr)
        .map_err(|_| ContractError::ProfileNotFound {})?;

    // Check if user has sufficient score
    if profile.total_score < config.min_score_for_badge {
        return Err(ContractError::InsufficientScore {});
    }

    // Check if badge already minted
    if profile.badges_earned.contains(&badge_type) {
        return Err(ContractError::BadgeAlreadyMinted {});
    }

    profile.badges_earned.push(badge_type.clone());
    FAN_PROFILES.save(deps.storage, &user_addr, &profile)?;

    Ok(Response::new()
        .add_attribute("method", "mint_badge")
        .add_attribute("user", user)
        .add_attribute("badge_type", badge_type)
        .add_attribute("badges_count", profile.badges_earned.len().to_string()))
}

pub fn update_config(
    deps: DepsMut,
    info: MessageInfo,
    nft_contract: Option<String>,
    min_score_for_badge: Option<u64>,
) -> Result<Response, ContractError> {
    let mut config = CONFIG.load(deps.storage)?;
    
    // Only owner can update config
    if info.sender != config.owner {
        return Err(ContractError::Unauthorized {});
    }

    if let Some(nft_addr) = nft_contract {
        config.nft_contract = Some(deps.api.addr_validate(&nft_addr)?);
    }

    if let Some(min_score) = min_score_for_badge {
        config.min_score_for_badge = min_score;
    }

    CONFIG.save(deps.storage, &config)?;

    Ok(Response::new()
        .add_attribute("method", "update_config"))
}

pub fn update_leaderboard(
    deps: DepsMut,
    _env: Env,
    _info: MessageInfo,
) -> Result<Response, ContractError> {
    // Get all profiles and sort by total score
    let mut profiles: Vec<FanProfile> = FAN_PROFILES
        .range(deps.storage, None, None, Order::Ascending)
        .filter_map(|item| item.ok().map(|(_, profile)| profile))
        .collect();

    profiles.sort_by(|a, b| b.total_score.cmp(&a.total_score));

    // Update ranks
    for (index, mut profile) in profiles.into_iter().enumerate() {
        profile.rank = Some((index + 1) as u64);
        FAN_PROFILES.save(deps.storage, &profile.user_address, &profile)?;
    }

    Ok(Response::new()
        .add_attribute("method", "update_leaderboard"))
}

#[cfg_attr(not(feature = "library"), entry_point)]
pub fn query(deps: Deps, _env: Env, msg: QueryMsg) -> StdResult<Binary> {
    match msg {
        QueryMsg::Config {} => to_binary(&query_config(deps)?),
        QueryMsg::FanProfile { user } => to_binary(&query_fan_profile(deps, user)?),
        QueryMsg::Leaderboard { limit } => to_binary(&query_leaderboard(deps, limit)?),
        QueryMsg::UserRank { user } => to_binary(&query_user_rank(deps, user)?),
        QueryMsg::Proof { proof_id } => to_binary(&query_proof(deps, proof_id)?),
        QueryMsg::UserProofs { user } => to_binary(&query_user_proofs(deps, user)?),
        QueryMsg::Stats {} => to_binary(&query_stats(deps)?),
    }
}

fn query_config(deps: Deps) -> StdResult<ConfigResponse> {
    let config = CONFIG.load(deps.storage)?;
    Ok(ConfigResponse {
        owner: config.owner,
        nft_contract: config.nft_contract,
        min_score_for_badge: config.min_score_for_badge,
    })
}

fn query_fan_profile(deps: Deps, user: String) -> StdResult<FanProfileResponse> {
    let user_addr = deps.api.addr_validate(&user)?;
    let profile = FAN_PROFILES.may_load(deps.storage, &user_addr)?;
    Ok(FanProfileResponse { profile })
}

fn query_leaderboard(deps: Deps, limit: Option<u32>) -> StdResult<LeaderboardResponse> {
    let limit = limit.unwrap_or(50) as usize;
    
    let mut profiles: Vec<FanProfile> = FAN_PROFILES
        .range(deps.storage, None, None, Order::Ascending)
        .filter_map(|item| item.ok().map(|(_, profile)| profile))
        .collect();

    profiles.sort_by(|a, b| b.total_score.cmp(&a.total_score));
    
    let entries: Vec<LeaderboardEntry> = profiles
        .into_iter()
        .take(limit)
        .enumerate()
        .map(|(index, profile)| LeaderboardEntry {
            rank: (index + 1) as u64,
            user_address: profile.user_address,
            total_score: profile.total_score,
            badges_count: profile.badges_earned.len() as u64,
        })
        .collect();

    let total_users = FAN_PROFILES
        .range(deps.storage, None, None, Order::Ascending)
        .count() as u64;

    Ok(LeaderboardResponse {
        entries,
        total_users,
    })
}

fn query_user_rank(deps: Deps, user: String) -> StdResult<RankResponse> {
    let user_addr = deps.api.addr_validate(&user)?;
    let profile = FAN_PROFILES.may_load(deps.storage, &user_addr)?;
    
    match profile {
        Some(p) => Ok(RankResponse {
            rank: p.rank,
            total_score: p.total_score,
        }),
        None => Ok(RankResponse {
            rank: None,
            total_score: 0,
        }),
    }
}

fn query_proof(deps: Deps, proof_id: String) -> StdResult<ProofResponse> {
    let proof = ZK_PROOFS.may_load(deps.storage, &proof_id)?;
    Ok(ProofResponse { proof })
}

fn query_user_proofs(deps: Deps, user: String) -> StdResult<UserProofsResponse> {
    let user_addr = deps.api.addr_validate(&user)?;
    
    let proofs: Vec<ZKProofRecord> = ZK_PROOFS
        .range(deps.storage, None, None, Order::Ascending)
        .filter_map(|item| {
            match item {
                Ok((_, proof)) if proof.user_address == user_addr => Some(proof),
                _ => None,
            }
        })
        .collect();

    Ok(UserProofsResponse { proofs })
}

fn query_stats(deps: Deps) -> StdResult<StatsResponse> {
    let total_users = FAN_PROFILES
        .range(deps.storage, None, None, Order::Ascending)
        .count() as u64;

    let all_proofs: Vec<ZKProofRecord> = ZK_PROOFS
        .range(deps.storage, None, None, Order::Ascending)
        .filter_map(|item| item.ok().map(|(_, proof)| proof))
        .collect();

    let total_proofs = all_proofs.len() as u64;
    let verified_proofs = all_proofs.iter().filter(|p| p.verified).count() as u64;

    let total_badges_minted: u64 = FAN_PROFILES
        .range(deps.storage, None, None, Order::Ascending)
        .filter_map(|item| item.ok().map(|(_, profile)| profile.badges_earned.len() as u64))
        .sum();

    let total_score: u64 = FAN_PROFILES
        .range(deps.storage, None, None, Order::Ascending)
        .filter_map(|item| item.ok().map(|(_, profile)| profile.total_score))
        .sum();

    let average_score = if total_users > 0 { total_score / total_users } else { 0 };

    Ok(StatsResponse {
        total_users,
        total_proofs,
        verified_proofs,
        total_badges_minted,
        average_score,
    })
}