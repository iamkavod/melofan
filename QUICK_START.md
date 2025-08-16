# 🚀 MeloFan Leaderboard - Quick Start Guide

Get your MeloFan app running in minutes!

## ⚡ Prerequisites

Make sure you have these installed:
- **Node.js** (v18+)
- **Expo CLI**: `npm install -g @expo/cli`
- **Expo Go app** on your phone
- **XION Wallet** (see wallet setup below)

## 👛 Wallet Setup for XION

XION supports multiple wallet options. Choose the one that works best for you:

### Option 1: Keplr Wallet (Recommended)
**Best for:** Cosmos ecosystem users, full DeFi features

1. **Install Keplr**:
   - Browser: Visit [keplr.app](https://www.keplr.app) and install extension
   - Mobile: Download Keplr from App Store/Play Store

2. **Add XION Network**:
   - Open Keplr → Click menu (3 lines) → "Manage Chain Visibility"
   - Search for "XION" and enable it
   - Visit: [wallet.keplr.app/chains/xion](https://wallet.keplr.app/chains/xion)

3. **Get Your Address**:
   - Select XION network in Keplr
   - Copy your XION wallet address (starts with `xion1...`)

### Option 2: MetaMask + XION
**Best for:** Ethereum users, familiar MetaMask interface

1. **Install MetaMask**: Visit [metamask.io](https://metamask.io)
2. **Add XION Network**:
   - Network Name: `XION Testnet`
   - RPC URL: `https://rpc.xion-testnet-2.burnt.com:443`
   - Chain ID: `xion-testnet-2`
   - Currency: `XION`

### Option 3: Abstraxion (XION's Native)
**Best for:** New users, gasless transactions, social login

- **Social Login**: Connect with Google, Twitter, etc.
- **Email**: Use email address for wallet creation
- **Passkey**: Use device biometrics
- **No seed phrases required!**

### Option 4: Mobile Wallets
- **Cosmostation**: Full Cosmos support
- **Leap Wallet**: User-friendly interface
- **Trust Wallet**: Multi-chain support

## 🏃‍♂️ Quick Setup (2 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Environment File
Create `.env` in project root:
```env
# Minimal setup for testing
EXPO_PUBLIC_RPC_ENDPOINT=https://rpc.testnet.xion.burnt.com
EXPO_PUBLIC_REST_ENDPOINT=https://api.testnet.xion.burnt.com

# Add your API keys (see API_KEYS_GUIDE.md for details)
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=your_spotify_client_id
EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
EXPO_PUBLIC_TICKETMASTER_API_KEY=your_ticketmaster_api_key
EXPO_PUBLIC_RECLAIM_APP_ID=your_reclaim_app_id
EXPO_PUBLIC_RECLAIM_APP_SECRET=your_reclaim_app_secret
```

### 3. Start the App
```bash
# Start Expo development server
npm start

# Or start with cache cleared
npm start -- --clear

# For web development
npm start -- --web
```

### 4. Run on Different Platforms

#### Mobile (Recommended)
1. Install **Expo Go** from App Store/Play Store
2. Scan the QR code from terminal
3. App should load with MeloFan branding

#### iOS Simulator (macOS only)
```bash
npm run ios
```

#### Android Emulator
```bash
npm run android
```

#### Web Browser (Development only)
- Press `w` in terminal after running `npm start`
- Or visit `http://localhost:8081` in browser

## 🧪 Testing Features

### Wallet Connection Test
1. **Open MeloFan App** → Should show login screen
2. **Tap "Connect with XION"** → Authentication modal opens
3. **Choose Connection Method**:
   - **Keplr**: Browser extension connects automatically
   - **MetaMask**: Prompts for network switch to XION
   - **Abstraxion**: Choose social login/email/passkey
   - **Mobile**: Deep links to wallet app
4. **Authorize Connection** → App requests wallet permissions
5. **Success** → Navigate to main app with wallet connected

### Authentication Flow Troubleshooting
- **Modal won't open?** Check wallet extension is installed
- **Connection fails?** Ensure correct network (XION testnet)
- **No wallet detected?** Try refreshing app or different wallet
- **Abstraxion issues?** Check internet connection for social login

### UI Navigation Test
- ✅ Check "Leaderboard" tab → should show empty leaderboard
- ✅ Check "Verify Fandom" tab → should show connection options
- ✅ Check "Profile" tab → should show profile setup

### API Integration Test (requires API keys)
- ✅ Connect Spotify → should open OAuth flow
- ✅ Generate proof → should create zkTLS proof
- ✅ Submit to blockchain → should interact with contracts

## 💰 Get XION Testnet Tokens

Before deploying contracts or testing blockchain features, you need testnet tokens:

### Step 1: Get Your Wallet Address
- **Keplr**: Select XION network → Copy address (starts with `xion1...`)
- **MetaMask**: Make sure XION network is selected → Copy address
- **Abstraxion**: Address shown in app after connecting
- **Mobile Wallets**: Switch to XION network → Copy address

### Step 2: Request Testnet Tokens

#### Option A: XION Testnet Faucet
1. Visit: **https://faucet.burnt.com**
2. Connect your wallet or paste wallet address
3. Complete captcha/verification
4. Request testnet XION tokens
5. Wait 30-60 seconds for tokens to arrive

#### Option B: Discord Faucet
1. Join XION Discord: **https://discord.gg/burnt**
2. Go to `#testnet-faucet` channel
3. Use command: `!faucet your_wallet_address`
4. Receive testnet tokens

### Step 3: Verify Token Balance

#### In Wallet
- **Keplr**: Check XION balance in dashboard
- **MetaMask**: Should show XION tokens
- **Mobile**: Refresh wallet to see balance

#### Using CLI (Advanced)
```bash
xiond query bank balances your_wallet_address --node https://rpc.xion-testnet-2.burnt.com:443
```

### Troubleshooting Token Requests
- **Faucet not working?** Try Discord method
- **No tokens received?** Check wallet address format
- **Wrong network?** Ensure you're on XION testnet
- **Still issues?** Ask in Discord `#testnet-support`

## 🔧 Contract Deployment (Optional)

For full blockchain functionality:

### Prerequisites
- **XION CLI** (`xiond`)
- **Docker Desktop**
- **Rust toolchain**
- **Testnet XION tokens** (see above section)

### Deploy Contracts
```bash
# Windows
npm run deploy-contracts-win

# Cross-platform
npm run deploy-contracts
```

## 🐛 Common Issues & Fixes

### "Metro bundler not starting"
```bash
npm start -- --clear
```

### "SVG not rendering"
```bash
# Install SVG support
npx expo install react-native-svg
```

### "Environment variables undefined"
- Check `.env` file is in project root
- Restart Expo server: `npm start`
- Ensure no extra spaces in variable names

### "XION connection failed"
- Verify RPC endpoints in `.env`
- Check internet connectivity
- Try restarting the app

## 📱 Platform Testing

### iOS
```bash
npm run ios
```

### Android
```bash
npm run android
```

### Web (Development)
```bash
# Open in browser
# Click "w" in Expo terminal
```

## 🎯 Feature Checklist

### Core Features
- [ ] App launches successfully
- [ ] MeloFan branding displays correctly
- [ ] Navigation between tabs works
- [ ] XION authentication modal appears

### API Features (with keys)
- [ ] Spotify OAuth flow completes
- [ ] Ticketmaster data loads
- [ ] zkTLS proof generation works
- [ ] Blockchain transactions succeed

### UI/UX
- [ ] Logo displays correctly
- [ ] Responsive design on different screen sizes
- [ ] Loading states show appropriately
- [ ] Error handling works

## 🚨 Need Help?

1. **Check API_KEYS_GUIDE.md** for detailed API setup
2. **Check DEPLOYMENT_GUIDE.md** for contract deployment
3. **Run with verbose logging**:
   ```bash
   npm start -- --verbose
   ```

## ✅ Success Criteria

Your app is working correctly when:
- ✅ App loads with MeloFan branding
- ✅ Navigation between screens works
- ✅ XION authentication initiates
- ✅ No console errors in development
- ✅ SVG logo renders properly

## 🎉 Next Steps

Once basic functionality works:
1. **Add API keys** from API_KEYS_GUIDE.md
2. **Deploy contracts** using deployment scripts
3. **Test full workflow** end-to-end
4. **Submit to app stores** using EAS Build

---

**Ready to prove your music fandom? Let's go! 🎵**