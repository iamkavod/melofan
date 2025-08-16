# meloFan Leaderboard Deployment Guide

This guide will walk you through deploying and testing the meloFan Leaderboard application step by step.

## Prerequisites

Before starting, ensure you have these tools installed:

### 1. Install XION CLI
```bash
# Download and install xion CLI from XION documentation
# Visit: https://docs.xion.burnt.com/develop/get-started/installation
# Note: Command is 'xion' not 'xiond'
```

### 2. Install Docker Desktop
- Download from: https://www.docker.com/products/docker-desktop/
- Ensure Docker is running before deployment

### 3. Install Rust
```bash
# Install Rust toolchain
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Add WASM target
rustup target add wasm32-unknown-unknown
```

### 4. Install Node.js and Dependencies
```bash
# Install project dependencies
npm install
```

## Step 1: Setup XION Wallet

### Create a deployer key:
```bash
xion keys add deployer
```

### Get testnet tokens:
1. Note your address: `xion keys show deployer -a`
2. Get tokens from XION faucet (Discord or faucet website)
3. Verify balance: `xion query bank balances $(xion keys show deployer -a) --node https://rpc.xion-testnet-2.burnt.com:443`

## Step 2: Configure Environment Variables

Create a `.env` file in the project root:

```env
# XION Configuration
EXPO_PUBLIC_RPC_ENDPOINT=https://rpc.testnet.xion.burnt.com
EXPO_PUBLIC_REST_ENDPOINT=https://api.testnet.xion.burnt.com

# API Keys (Register at respective developer portals)
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=your_spotify_client_id
EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
EXPO_PUBLIC_TICKETMASTER_API_KEY=your_ticketmaster_api_key
EXPO_PUBLIC_RECLAIM_APP_ID=your_reclaim_app_id
EXPO_PUBLIC_RECLAIM_APP_SECRET=your_reclaim_app_secret

# These will be filled automatically after contract deployment
EXPO_PUBLIC_LEADERBOARD_CONTRACT_ADDRESS=
EXPO_PUBLIC_NFT_CONTRACT_ADDRESS=
```

### Getting API Keys:

**Spotify:**
1. Go to https://developer.spotify.com/dashboard
2. Create an app
3. Copy Client ID and Secret
4. Add redirect URI: `melofan://spotify-auth`

**Ticketmaster:**
1. Go to https://developer.ticketmaster.com/
2. Register and get API key

**Reclaim Protocol:**
1. Go to https://dev.reclaimprotocol.org/
2. Create an app and get credentials

## Step 3: Deploy Smart Contracts

### Option A: Windows (PowerShell)
```powershell
npm run deploy-contracts-win
```

### Option B: Cross-platform (Node.js)
```bash
npm run deploy-contracts
```

### Option C: Manual Deployment
```bash
# Build contracts
cd contracts/melofan-leaderboard && cargo wasm
cd ../melofan-nft && cargo wasm
cd ../..

# Optimize (requires Docker)
docker run --rm -v "$(pwd)/contracts/melofan-leaderboard":/code \
  --mount type=volume,source="melofan-leaderboard_cache",target=/code/target \
  --mount type=volume,source=registry_cache,target=/usr/local/cargo/registry \
  cosmwasm/rust-optimizer:0.12.6

# Deploy with node script
node scripts/deploy-contracts.js
```

**Expected Output:**
```
🚀 Deploying meloFan Leaderboard Contracts to XION Testnet
✅ NFT Contract Code ID: 123
✅ Leaderboard Contract Code ID: 124
✅ NFT Contract Address: xion1abc...def
✅ Leaderboard Contract Address: xion1ghi...jkl
✅ Deployment complete!
```

## Step 4: Start the Application

```bash
# Start the development server
npm start

# Run on specific platforms
npm run ios      # iOS simulator
npm run android  # Android emulator
```

### Using Expo Go (Recommended)
1. Install Expo Go on your mobile device
2. Scan the QR code from `npm start`
3. The app will load with your deployed contracts

## Step 5: Testing the Application

### 1. Authentication Testing
- Open the app
- Tap "Connect with XION"
- Follow the authentication flow
- Verify connection success

### 2. Spotify Integration Testing
- Navigate to "Verify Fandom" tab
- Tap "Connect Spotify" 
- Complete OAuth flow
- Verify data loading

### 3. zkTLS Proof Generation Testing
- After connecting Spotify
- Tap "Generate Spotify Proof"
- Verify proof creation
- Check blockchain submission

### 4. Leaderboard Testing
- Navigate to "Leaderboard" tab
- Verify your entry appears
- Test ranking updates

### 5. NFT Badge Testing
- Navigate to "Profile" tab
- Check badge eligibility
- Mint available badges

## Step 6: Contract Interaction Examples

### Query Leaderboard (CLI)
```bash
xion query wasm contract-state smart $LEADERBOARD_ADDRESS \
  '{"leaderboard":{"limit":10}}' \
  --node https://rpc.xion-testnet-2.burnt.com:443
```

### Submit Proof (via app)
The app automatically handles contract interactions, but you can verify transactions:

```bash
# Check recent transactions
xion query txs --events 'wasm._contract_address=$LEADERBOARD_ADDRESS' \
  --node https://rpc.xion-testnet-2.burnt.com:443
```

## Troubleshooting

### Contract Deployment Issues

**"Code ID not found":**
- Check if contracts were stored successfully
- Verify xion CLI is connected to testnet
- Ensure sufficient gas fees

**"Failed to instantiate":**
- Check init message format
- Verify contract dependencies
- Check account balance

### App Runtime Issues

**"Contract not deployed":**
- Run contract deployment first
- Check .env file has contract addresses
- Restart Expo server after deployment

**"XION connection failed":**
- Verify RPC endpoints in .env
- Check network connectivity
- Try restarting the app

**"Spotify authentication failed":**
- Verify client ID/secret in .env
- Check redirect URI matches app.json scheme
- Ensure Spotify app is configured correctly

### Build Issues

**Metro bundler errors:**
```bash
npm start -- --clear
```

**TypeScript errors:**
```bash
# Check for import issues
npm run lint
```

**Platform-specific issues:**
```bash
# iOS
cd ios && pod install
npm run ios

# Android
cd android && ./gradlew clean
npm run android
```

## Production Deployment

### Building for App Stores

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build
eas build --platform ios
eas build --platform android
```

### Environment Variables for Production
Update `.env` with production values:
- Use mainnet RPC endpoints
- Production API credentials
- Deployed mainnet contract addresses

## Security Considerations

1. **Never commit secrets to git**
2. **Use production RPC endpoints for mainnet**
3. **Validate all user inputs**
4. **Test thoroughly before mainnet deployment**
5. **Monitor contract interactions**

## Support

If you encounter issues:
1. Check this troubleshooting guide
2. Review app logs in Expo/Metro
3. Check XION blockchain explorer for transactions
4. Join XION Discord for community support

---

**Your meloFan Leaderboard is now ready to use! 🎉**