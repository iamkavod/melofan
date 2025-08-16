#!/bin/bash

# XION Testnet Configuration
CHAIN_ID="xion-testnet-1"
RPC_URL="https://rpc.testnet.xion.burnt.com"
DEPLOYER_KEY="deployer"
GAS_PRICES="0.025uxion"

echo "🚀 Deploying Superfan Leaderboard Contracts to XION Testnet"

# Build contracts
echo "📦 Building contracts..."
cd contracts/superfan-leaderboard
cargo wasm
cd ../superfan-nft
cargo wasm
cd ../..

# Optimize contracts
echo "⚡ Optimizing contracts..."
docker run --rm -v "$(pwd)/contracts/superfan-leaderboard":/code \
  --mount type=volume,source="$(basename "$(pwd)")_cache",target=/code/target \
  --mount type=volume,source=registry_cache,target=/usr/local/cargo/registry \
  cosmwasm/rust-optimizer:0.12.6

docker run --rm -v "$(pwd)/contracts/superfan-nft":/code \
  --mount type=volume,source="$(basename "$(pwd)")_cache",target=/code/target \
  --mount type=volume,source=registry_cache,target=/usr/local/cargo/registry \
  cosmwasm/rust-optimizer:0.12.6

# Store contracts on-chain
echo "📤 Storing NFT contract..."
NFT_CODE_ID=$(xiond tx wasm store contracts/superfan-nft/artifacts/superfan_nft.wasm \
  --from $DEPLOYER_KEY \
  --chain-id $CHAIN_ID \
  --node $RPC_URL \
  --gas auto \
  --gas-adjustment 1.3 \
  --gas-prices $GAS_PRICES \
  --output json -y | jq -r '.logs[0].events[-1].attributes[-1].value')

echo "NFT Contract Code ID: $NFT_CODE_ID"

echo "📤 Storing Leaderboard contract..."
LEADERBOARD_CODE_ID=$(xiond tx wasm store contracts/superfan-leaderboard/artifacts/superfan_leaderboard.wasm \
  --from $DEPLOYER_KEY \
  --chain-id $CHAIN_ID \
  --node $RPC_URL \
  --gas auto \
  --gas-adjustment 1.3 \
  --gas-prices $GAS_PRICES \
  --output json -y | jq -r '.logs[0].events[-1].attributes[-1].value')

echo "Leaderboard Contract Code ID: $LEADERBOARD_CODE_ID"

# Instantiate NFT contract
echo "🏗️ Instantiating NFT contract..."
NFT_INIT_MSG='{"name":"SuperFan Badges","symbol":"SFBADGE","minter":"'$(xiond keys show $DEPLOYER_KEY -a)'"}'
NFT_CONTRACT_ADDR=$(xiond tx wasm instantiate $NFT_CODE_ID "$NFT_INIT_MSG" \
  --from $DEPLOYER_KEY \
  --chain-id $CHAIN_ID \
  --node $RPC_URL \
  --gas auto \
  --gas-adjustment 1.3 \
  --gas-prices $GAS_PRICES \
  --label "superfan-nft" \
  --output json -y | jq -r '.logs[0].events[-1].attributes[-1].value')

echo "NFT Contract Address: $NFT_CONTRACT_ADDR"

# Instantiate Leaderboard contract
echo "🏗️ Instantiating Leaderboard contract..."
LEADERBOARD_INIT_MSG='{"nft_contract":"'$NFT_CONTRACT_ADDR'","min_score_for_badge":100}'
LEADERBOARD_CONTRACT_ADDR=$(xiond tx wasm instantiate $LEADERBOARD_CODE_ID "$LEADERBOARD_INIT_MSG" \
  --from $DEPLOYER_KEY \
  --chain-id $CHAIN_ID \
  --node $RPC_URL \
  --gas auto \
  --gas-adjustment 1.3 \
  --gas-prices $GAS_PRICES \
  --label "superfan-leaderboard" \
  --output json -y | jq -r '.logs[0].events[-1].attributes[-1].value')

echo "Leaderboard Contract Address: $LEADERBOARD_CONTRACT_ADDR"

# Update NFT minter to be the leaderboard contract
echo "🔧 Setting leaderboard as NFT minter..."
UPDATE_MINTER_MSG='{"update_minter":{"new_minter":"'$LEADERBOARD_CONTRACT_ADDR'"}}'
xiond tx wasm execute $NFT_CONTRACT_ADDR "$UPDATE_MINTER_MSG" \
  --from $DEPLOYER_KEY \
  --chain-id $CHAIN_ID \
  --node $RPC_URL \
  --gas auto \
  --gas-adjustment 1.3 \
  --gas-prices $GAS_PRICES \
  -y

echo "✅ Deployment complete!"
echo ""
echo "📝 Contract Addresses:"
echo "NFT Contract: $NFT_CONTRACT_ADDR"
echo "Leaderboard Contract: $LEADERBOARD_CONTRACT_ADDR"
echo ""
echo "🔧 Update your .env file with these addresses:"
echo "NFT_CONTRACT_ADDRESS=$NFT_CONTRACT_ADDR"
echo "LEADERBOARD_CONTRACT_ADDRESS=$LEADERBOARD_CONTRACT_ADDR"