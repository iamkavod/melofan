# 🚀 MeloFan Leaderboard - Quick Start Guide

Get your MeloFan app running in minutes!

## ⚡ Prerequisites

Make sure you have these installed:
- **Node.js** (v18+)
- **Expo CLI**: `npm install -g @expo/cli`
- **Expo Go app** on your phone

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
npm start
```

### 4. Test on Your Phone
1. Install **Expo Go** from App Store/Play Store
2. Scan the QR code from terminal
3. App should load with MeloFan branding

## 🧪 Testing Features

### Authentication Test
- ✅ Open app → should show MeloFan login screen
- ✅ Tap "Connect with XION" → should open authentication modal
- ✅ Complete authentication → should navigate to main app

### UI Navigation Test
- ✅ Check "Leaderboard" tab → should show empty leaderboard
- ✅ Check "Verify Fandom" tab → should show connection options
- ✅ Check "Profile" tab → should show profile setup

### API Integration Test (requires API keys)
- ✅ Connect Spotify → should open OAuth flow
- ✅ Generate proof → should create zkTLS proof
- ✅ Submit to blockchain → should interact with contracts

## 🔧 Contract Deployment (Optional)

For full blockchain functionality:

### Prerequisites
- **XION CLI** (`xiond`)
- **Docker Desktop**
- **Rust toolchain**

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