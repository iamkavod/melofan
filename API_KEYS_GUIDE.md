# 🔑 MeloFan API Keys Setup Guide

This guide walks you through obtaining all the required API keys for the MeloFan Leaderboard app.

## Required Environment Variables

Create a `.env` file in the project root with these variables:

```env
# Spotify Web API
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=your_spotify_client_id
EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

# Ticketmaster Discovery API
EXPO_PUBLIC_TICKETMASTER_API_KEY=your_ticketmaster_api_key

# Reclaim Protocol (zkTLS)
EXPO_PUBLIC_RECLAIM_APP_ID=your_reclaim_app_id
EXPO_PUBLIC_RECLAIM_APP_SECRET=your_reclaim_app_secret

# XION Blockchain (Optional - defaults provided)
EXPO_PUBLIC_RPC_ENDPOINT=https://rpc.testnet.xion.burnt.com
EXPO_PUBLIC_REST_ENDPOINT=https://api.testnet.xion.burnt.com
```

---

## 🎵 1. Spotify Web API Setup

### Step 1: Create Spotify Developer Account
1. Go to [Spotify for Developers](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account (create one if needed)
3. Accept the Terms of Service

### Step 2: Create a New App
1. Click **"Create app"**
2. Fill in the details:
   - **App name**: `MeloFan Leaderboard`
   - **App description**: `Privacy-preserving music fan verification app`
   - **Website**: `https://github.com/your-username/melofan-app` (or any placeholder)
   - **Redirect URIs**: See Step 4 below for mobile configuration
   - **Which API/SDKs are you planning to use?**: Check **Web API**

### Step 3: Get Your Credentials
1. After creating the app, you'll see your **Client ID**
2. Click **"Show client secret"** to reveal your **Client Secret**
3. Copy both values to your `.env` file:
   ```env
   EXPO_PUBLIC_SPOTIFY_CLIENT_ID=your_client_id_here
   EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET=your_client_secret_here
   ```

### Step 4: Configure Redirect URIs for Mobile Apps

**For Development & Testing:**
1. In your app settings, under **Redirect URIs**, add these URLs:
   - `melofan://spotify-auth` (custom scheme for mobile)
   - `http://localhost:19006/spotify-auth` (for Expo web testing)
   - `exp://127.0.0.1:19000/--/spotify-auth` (for Expo Go development)

**For Production:**
1. When publishing your app, you'll need to update the redirect URI to match your published app's scheme:
   - iOS: `melofan://spotify-auth` (using your app's custom URL scheme)
   - Android: `melofan://spotify-auth` (using your app's custom URL scheme)

**🔧 Mobile App Setup Notes:**
- Custom URL schemes (like `melofan://`) are the standard way to handle OAuth redirects in mobile apps
- Spotify **does support** custom schemes for mobile applications - you don't need HTTPS
- The redirect URI in your Spotify app settings must **exactly match** what you use in your code
- For Expo development, the scheme is automatically generated based on your app's `scheme` setting in `app.json`

### ⚠️ Important Notes:
- Keep your **Client Secret** secure and never commit it to public repositories
- Test your redirect URI by copying it into a browser - it should open your app (when installed)
- If you get redirect URI mismatch errors, double-check the exact spelling and formatting
- The redirect URI must exactly match what's configured in the app
- Spotify APIs have rate limits (usually sufficient for development)

---

## 🎫 2. Ticketmaster Discovery API Setup

### Step 1: Create Ticketmaster Developer Account
1. Go to [Ticketmaster Developer Portal](https://developer.ticketmaster.com/)
2. Click **"Get Your API Key"**
3. Sign up for a new account or log in

### Step 2: Create a New App
1. After logging in, go to **"My Apps"**
2. Click **"Add a New App"**
3. Fill in the details:
   - **App Name**: `MeloFan Leaderboard`
   - **Description**: `Music fan verification and concert attendance tracking`
   - **Website URL**: **REQUIRED** - See options below ⬇️
   - **Company**: Your company or personal name

### 🌐 **Website URL Options (Ticketmaster Requires This):**

**Option 1: GitHub Repository (Easiest)**
```
https://github.com/your-username/melofan-leaderboard
```

**Option 2: Free Static Site**
- Create a simple page on [GitHub Pages](https://pages.github.com/)
- Use [Netlify](https://netlify.com/) or [Vercel](https://vercel.com/) 
- Example: `https://your-username.github.io/melofan-app`

**Option 3: Temporary Landing Page**
```
https://melofan-app.example.com
```
(You can create a simple HTML page explaining your app)

**Option 4: Social Media Profile**
```
https://twitter.com/your-handle
https://linkedin.com/in/your-profile
```

**📝 Note:** Ticketmaster requires a website URL for API approval. A GitHub repo URL or simple landing page is sufficient for development purposes.

### Step 3: Get Your API Key
1. Once approved, you'll receive an API key
2. Copy it to your `.env` file:
   ```env
   EXPO_PUBLIC_TICKETMASTER_API_KEY=your_api_key_here
   ```

### Step 4: Understand Rate Limits
- **Rate Limit**: 5,000 requests per day
- **Quota Limit**: 1,000 requests per day for Discovery API
- For production apps, you may need to request higher limits

### 📝 API Usage Notes:
- The Discovery API provides event information, venue details, and artist data
- For actual ticket purchase verification, you'd need partnership agreements
- Our app uses the public Discovery API for demo purposes

---

## 🔒 3. Reclaim Protocol (zkTLS) Setup

### Step 1: Visit Reclaim Protocol
1. Go to [Reclaim Protocol Developer Portal](https://dev.reclaimprotocol.org/)
2. Sign up for a developer account

### Step 2: Create a New Application
1. Click **"Create New App"**
2. Fill in the details:
   - **App Name**: `MeloFan Leaderboard`
   - **Description**: `Privacy-preserving music fan verification using zkTLS proofs`
   - **Use Case**: `Identity Verification / Social Proof`

### Step 3: Configure Providers
1. In your app dashboard, add these providers:
   - **Spotify**: For music listening verification
   - **Ticketmaster**: For event attendance verification
2. Configure the callback URLs and verification parameters

### Step 4: Get Your Credentials
1. From your app dashboard, copy:
   - **App ID**
   - **App Secret**
2. Add them to your `.env` file:
   ```env
   EXPO_PUBLIC_RECLAIM_APP_ID=your_app_id_here
   EXPO_PUBLIC_RECLAIM_APP_SECRET=your_app_secret_here
   ```

### 🔐 zkTLS Benefits:
- **Privacy**: Only proves claims without revealing raw data
- **Security**: Cryptographically verifiable proofs
- **Decentralized**: No need to trust centralized authorities

---

## ⛓️ 4. XION Blockchain Configuration (Optional)

The app includes default XION testnet endpoints, but you can customize them:

### Default Configuration:
```env
EXPO_PUBLIC_RPC_ENDPOINT=https://rpc.testnet.xion.burnt.com
EXPO_PUBLIC_REST_ENDPOINT=https://api.testnet.xion.burnt.com
```

### For Custom XION Setup:
1. If running your own XION node, update the endpoints
2. For mainnet deployment, use mainnet endpoints
3. Ensure your XION CLI is configured with the same network

---

## 📁 5. Final .env File Example

Your complete `.env` file should look like this:

```env
# Spotify Web API
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET=z9y8x7w6v5u4t3s2r1q0p9o8n7m6l5k4

# Ticketmaster Discovery API
EXPO_PUBLIC_TICKETMASTER_API_KEY=AbCdEfGhIjKlMnOpQrStUvWxYz123456

# Reclaim Protocol
EXPO_PUBLIC_RECLAIM_APP_ID=reclaim_app_12345678
EXPO_PUBLIC_RECLAIM_APP_SECRET=reclaim_secret_abcdefgh

# XION Blockchain (using defaults)
EXPO_PUBLIC_RPC_ENDPOINT=https://rpc.testnet.xion.burnt.com
EXPO_PUBLIC_REST_ENDPOINT=https://api.testnet.xion.burnt.com

# Contract addresses (filled automatically after deployment)
EXPO_PUBLIC_LEADERBOARD_CONTRACT_ADDRESS=
EXPO_PUBLIC_NFT_CONTRACT_ADDRESS=
```

---

## 🚨 Security Best Practices

### 1. Environment Variables
- ✅ **DO**: Use `EXPO_PUBLIC_` prefix for client-side variables
- ✅ **DO**: Keep sensitive secrets in environment variables
- ❌ **DON'T**: Commit `.env` files to Git
- ❌ **DON'T**: Share API keys publicly

### 2. API Key Management
- Store secrets in secure password managers
- Rotate API keys regularly
- Monitor API usage for unusual activity
- Use different keys for development/production

### 3. Git Security
Add to your `.gitignore`:
```
.env
.env.local
.env.development
.env.test
.env.production
```

---

## 🔧 Troubleshooting Common Issues

### Spotify Issues
**Problem**: "Invalid redirect URI"
**Solution**: Ensure `melofan://spotify-auth` is exactly configured in Spotify Dashboard

**Problem**: "Invalid client credentials"
**Solution**: Double-check Client ID and Secret, ensure no extra spaces

### Ticketmaster Issues
**Problem**: "API key invalid"
**Solution**: Wait for approval (can take 24-48 hours) or check if key is correctly copied

**Problem**: "Rate limit exceeded"
**Solution**: Wait for quota reset or optimize API calls

### Reclaim Protocol Issues
**Problem**: "App not found"
**Solution**: Ensure App ID is correct and app is active

**Problem**: "Provider not configured"
**Solution**: Configure Spotify/Ticketmaster providers in Reclaim dashboard

### Environment Variables Issues
**Problem**: "Environment variable undefined"
**Solution**: 
1. Check `.env` file is in project root
2. Restart Expo development server
3. Ensure variable names match exactly

---

## 📞 Support Resources

### Spotify
- [Web API Documentation](https://developer.spotify.com/documentation/web-api/)
- [Community Forum](https://community.spotify.com/t5/Spotify-for-Developers/bd-p/Spotify_Developer)

### Ticketmaster
- [Discovery API Docs](https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/)
- [Support Portal](https://developer.ticketmaster.com/support/)

### Reclaim Protocol
- [Documentation](https://docs.reclaimprotocol.org/)
- [Discord Community](https://discord.gg/reclaim)

### XION
- [Developer Docs](https://docs.xion.burnt.com/)
- [Discord](https://discord.gg/xion)

---

## ✅ Quick Verification Checklist

Before running the app, verify:

- [ ] All environment variables are set in `.env`
- [ ] Spotify app has correct redirect URI configured
- [ ] Ticketmaster API key is approved and active
- [ ] Reclaim Protocol app is configured with providers
- [ ] `.env` file is in project root directory
- [ ] Expo development server is restarted after changes

---

**🎉 You're now ready to run MeloFan with all APIs configured!**

Run `npm start` and test each integration step by step.