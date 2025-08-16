use cosmwasm_std::Empty;

pub use cw721_base::{
    ContractError, ExecuteMsg, InstantiateMsg, MinterResponse, QueryMsg,
};

// This is a simple wrapper around cw721-base to instantiate a concrete type.
// The contract can be extended by adding custom logic to the execute and query handlers.

pub type Extension = Option<Empty>;
pub type SuperfanNFTContract<'a> = cw721_base::Cw721Contract<'a, Extension, Empty, Empty, Empty>;
pub type ExecuteMsg_ = cw721_base::ExecuteMsg<Extension, Empty>;
pub type QueryMsg_ = cw721_base::QueryMsg<Empty>;

#[cfg(not(feature = "library"))]
pub mod entry {
    use super::*;

    use cosmwasm_std::entry_point;
    use cosmwasm_std::{Binary, Deps, DepsMut, Env, MessageInfo, Response, StdResult};

    #[entry_point]
    pub fn instantiate(
        deps: DepsMut,
        env: Env,
        info: MessageInfo,
        msg: InstantiateMsg,
    ) -> StdResult<Response> {
        let tract = SuperfanNFTContract::default();
        tract.instantiate(deps, env, info, msg)
    }

    #[entry_point]
    pub fn execute(
        deps: DepsMut,
        env: Env,
        info: MessageInfo,
        msg: ExecuteMsg_,
    ) -> Result<Response, ContractError> {
        let tract = SuperfanNFTContract::default();
        tract.execute(deps, env, info, msg)
    }

    #[entry_point]
    pub fn query(deps: Deps, env: Env, msg: QueryMsg_) -> StdResult<Binary> {
        let tract = SuperfanNFTContract::default();
        tract.query(deps, env, msg)
    }
}