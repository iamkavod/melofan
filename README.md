# MeloFan Leaderboard 🎵

A privacy-preserving mobile app that verifies music fandom using zkTLS proofs and ranks fans on a blockchain-based leaderboard. Built from scratch for the XION ecosystem with React Native, Expo, and CosmWasm smart contracts.

![MeloFan Leaderboard](https://via.placeholder.com/800x400/6B73FF/FFFFFF?text=MeloFan+Leaderboard)

## 🚀 Hackathon Compliance

This project was built **from scratch** during the hackathon period and meets all eligibility requirements:

- ✅ **Mobile-first approach**: Cross-platform React Native app with Expo
- ✅ **XION blockchain integration**: Full integration with XION testnet and abstracted accounts
- ✅ **Dave SDK integration**: Uses `@burnt-labs/abstraxion-react-native` for walletless authentication
- ✅ **zkTLS implementation**: Privacy-preserving proofs via Reclaim Protocol
- ✅ **Real API integrations**: Spotify Web API and Ticketmaster Discovery API
- ✅ **Smart contracts**: Custom CosmWasm contracts for leaderboard and NFT badges
- ✅ **No pre-existing code**: Built entirely during hackathon period

## 🎯 Key Features

### 🔐 Privacy-Preserving Verification
- **zkTLS Proofs**: Generate zero-knowledge proofs of Spotify listening data and Ticketmaster attendance
- **Data Protection**: Prove claims like "I'm a top 1% Taylor Swift listener" without revealing full listening history
- **On-chain Verification**: Smart contract verification of proofs while maintaining privacy

### 🎵 Spotify Integration
- **OAuth Flow**: Secure authentication with Spotify Web API
- **Listening Analytics**: Fetch top artists, play counts, and listening statistics
- **Fan Claims**: Generate proofs for top listener status, hours listened, and fan dedication

### 🎫 Ticketmaster Integration
- **Event Discovery**: Search and verify concert attendance
- **Attendance Proofs**: Prove concert attendance without revealing specific event details
- **Venue Analytics**: Track favorite venues and artist followings

### 🏆 Blockchain Leaderboard
- **XION Integration**: Deployed on XION testnet with abstracted accounts
- **Smart Rankings**: Automatic leaderboard calculation based on verified proofs
- **NFT Badges**: Mint achievement badges as NFT rewards for top performers

### 📱 Mobile Experience
- **Walletless Auth**: Email/Google login via XION abstracted accounts
- **Cross-platform**: iOS and Android support through React Native + Expo
- **Intuitive UI**: Clean, modern interface optimized for mobile

## 🛠️ Tech Stack

### Frontend
- **React Native 0.79.3** - Cross-platform mobile framework
- **Expo 53** - Development platform and build tools
- **TypeScript** - Type-safe development
- **React Navigation** - Screen navigation and routing

### Blockchain
- **XION Testnet** - Layer 1 blockchain with abstracted accounts
- **Dave SDK** (`@burnt-labs/abstraxion-react-native`) - XION mobile integration
- **CosmWasm** - Smart contract framework
- **Rust** - Smart contract development language

### Privacy & Verification
- **Reclaim Protocol** (`@reclaimprotocol/js-sdk`) - zkTLS proof generation
- **Spotify Web API** - Music listening data
- **Ticketmaster Discovery API v2** - Event and attendance data

## 📦 Installation & Setup

### Prerequisites

```bash
# Install Node.js (v18 or higher)
node --version  # Should be v18+

# Install Expo CLI
npm install -g @expo/cli

# Install Docker (for contract compilation)
docker --version

# Install Rust (for smart contracts)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd xion-mobile-quickstart

# Install React Native dependencies
npm install
```

### 2. Environment Configuration

Create `.env` file in the project root:

```bash
# XION Testnet
XION_RPC_URL=https://rpc.testnet.xion.burnt.com
XION_REST_URL=https://api.testnet.xion.burnt.com
XION_CHAIN_ID=xion-testnet-1
XION_DENOM=uxion

# Spotify API (Register at https://developer.spotify.com)
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_REDIRECT_URI=melofan://spotify-auth

# Ticketmaster API (Register at https://developer.ticketmaster.com)
TICKETMASTER_API_KEY=your_ticketmaster_api_key
TICKETMASTER_BASE_URL=https://app.ticketmaster.com/discovery/v2

# Reclaim Protocol (Register at https://reclaim.network)
RECLAIM_APP_ID=your_reclaim_app_id
RECLAIM_APP_SECRET=your_reclaim_app_secret

# Contract Addresses (Fill after deployment)
LEADERBOARD_CONTRACT_ADDRESS=
NFT_CONTRACT_ADDRESS=
```

### 3. Deploy Smart Contracts

```bash
# Make deployment script executable
chmod +x scripts/deploy-contracts.sh

# Deploy to XION testnet
./scripts/deploy-contracts.sh

# Update .env with deployed contract addresses
```

### 4. Start Development Server

```bash
# Start Expo development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## 📱 Testing the App

### Using Expo Go (Recommended for Testing)

1. Install Expo Go on your mobile device
2. Scan the QR code from `npm start`
3. Test all features on your physical device

### Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure builds
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## 🔒 Privacy & Security

### Zero-Knowledge Proofs
The app uses zkTLS (Zero-Knowledge Transport Layer Security) to generate privacy-preserving proofs:

**What gets proven:**
- ✅ "I listened to Taylor Swift for 100+ hours"
- ✅ "I attended 5+ concerts this year"  
- ✅ "I'm in the top 1% of fans for this artist"

**What stays private:**
- ❌ Complete listening history
- ❌ Specific songs or albums
- ❌ Exact event details or dates
- ❌ Personal identification information

### Security Features
- **No Private Keys**: XION abstracted accounts eliminate wallet complexity
- **Local Proof Generation**: zkTLS proofs generated client-side
- **Encrypted Storage**: Sensitive data encrypted in device storage
- **API Key Protection**: Environment variables and secure key management

## 🏆 Demo Scenarios

### Scenario 1: Top Spotify Listener
1. User connects Spotify account
2. App fetches listening data showing Taylor Swift as #1 artist
3. zkTLS proof generated: "Top 5% Taylor Swift listener"
4. Proof verified on-chain, user receives 95 points
5. User climbs leaderboard and earns "melofan" NFT badge

### Scenario 2: Concert Enthusiast  
1. User provides Ticketmaster event attendance data
2. System verifies attendance at 3+ Taylor Swift concerts
3. zkTLS proof generated: "Attended 3+ concerts by Taylor Swift"
4. Proof adds 30 points to user's score
5. Combined with Spotify score, user qualifies for "Ultimate Fan" badge

## 🚨 Troubleshooting

### Common Issues

**Metro bundler issues:**
```bash
npm start -- --clear
```

**iOS simulator problems:**
```bash
npm run ios
```

**Android build errors:**
```bash
npm run android
```

**Environment variable not found:**
- Ensure `.env` file is in project root
- Restart Expo development server after changes
- Check `babel.config.js` includes react-native-dotenv plugin

## 🔗 Links

- **XION Blockchain**: https://xion.burnt.com
- **Dave SDK Documentation**: https://docs.burnt.com
- **Reclaim Protocol**: https://reclaim.network  
- **Spotify Web API**: https://developer.spotify.com
- **Ticketmaster API**: https://developer.ticketmaster.com
- **Expo Documentation**: https://docs.expo.dev
- **CosmWasm**: https://cosmwasm.com

---

**Built with ❤️ for the XION ecosystem hackathon**

*MeloFan Leaderboard demonstrates the power of privacy-preserving verification in web3, enabling users to prove their music fandom while maintaining complete data privacy through zero-knowledge proofs.*
