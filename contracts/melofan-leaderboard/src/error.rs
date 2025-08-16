use cosmwasm_std::StdError;
use thiserror::Error;

#[derive(Error, Debug)]
pub enum ContractError {
    #[error("{0}")]
    Std(#[from] StdError),

    #[error("Unauthorized")]
    Unauthorized {},

    #[error("Proof not found: {proof_id}")]
    ProofNotFound { proof_id: String },

    #[error("Proof already verified: {proof_id}")]
    ProofAlreadyVerified { proof_id: String },

    #[error("Invalid proof verification hash")]
    InvalidProofHash {},

    #[error("User profile not found")]
    ProfileNotFound {},

    #[error("Insufficient score for badge minting")]
    InsufficientScore {},

    #[error("Badge already minted for this user")]
    BadgeAlreadyMinted {},

    #[error("NFT contract not configured")]
    NFTContractNotConfigured {},

    #[error("Invalid proof type: {proof_type}")]
    InvalidProofType { proof_type: String },

    #[error("Duplicate proof submission: {proof_id}")]
    DuplicateProof { proof_id: String },
}