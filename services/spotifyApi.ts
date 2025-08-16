import { 
  makeRedirectUri, 
  useAuthRequest, 
  AuthRequest,
  AuthRequestPromptOptions,
  ResponseType,
  AuthRequestConfig
} from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Complete the auth session for better UX
WebBrowser.maybeCompleteAuthSession();

// Spotify configuration
const SPOTIFY_CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID || '';
const SPOTIFY_CLIENT_SECRET = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET || '';

// Discovery endpoints
const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

const SPOTIFY_BASE_URL = 'https://api.spotify.com/v1';

export interface SpotifyUser {
  id: string;
  display_name: string;
  email: string;
  images: Array<{ url: string }>;
  followers: { total: number };
}

export interface SpotifyArtist {
  id: string;
  name: string;
  genres: string[];
  popularity: number;
  followers: { total: number };
  images: Array<{ url: string }>;
}

export interface SpotifyTopArtistsResponse {
  items: SpotifyArtist[];
  total: number;
  limit: number;
  offset: number;
}

export interface SpotifyListeningStats {
  topArtists: SpotifyArtist[];
  totalPlaytime: number;
  favoriteGenres: string[];
  topArtistPlaytime: { [artistId: string]: number };
}

export class SpotifyService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private tokenExpiryTime: number | null = null;

  private scopes = [
    'user-read-private',
    'user-read-email',
    'user-top-read',
    'user-read-recently-played',
    'user-library-read',
  ];

  // Get redirect URI for current platform
  private getRedirectUri(): string {
    return makeRedirectUri({
      scheme: 'melofan',
      path: 'spotify-auth',
    });
  }

  // Create auth request for React component
  createAuthRequest(): [AuthRequest | null, any, () => Promise<any>] {
    const redirectUri = this.getRedirectUri();

    const [request, response, promptAsync] = useAuthRequest(
      {
        clientId: SPOTIFY_CLIENT_ID,
        scopes: this.scopes,
        usePKCE: false,
        redirectUri,
        responseType: ResponseType.Code,
      },
      discovery
    );

    return [request, response, promptAsync];
  }

  // Standalone authentication method
  async authenticate(): Promise<boolean> {
    if (!SPOTIFY_CLIENT_ID) {
      throw new Error('Spotify client ID not configured. Please set EXPO_PUBLIC_SPOTIFY_CLIENT_ID in your environment.');
    }

    try {
      const redirectUri = this.getRedirectUri();
      
      const authUrl = `${discovery.authorizationEndpoint}?${new URLSearchParams({
        response_type: 'code',
        client_id: SPOTIFY_CLIENT_ID,
        scope: this.scopes.join(' '),
        redirect_uri: redirectUri,
        show_dialog: 'true',
      })}`;

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      
      if (result.type === 'success' && result.url) {
        const url = new URL(result.url);
        const code = url.searchParams.get('code');
        
        if (code) {
          await this.exchangeCodeForToken(code);
          return true;
        }
      }
      
      throw new Error('Authorization failed or was cancelled');
    } catch (error) {
      console.error('Spotify authentication failed:', error);
      throw new Error('Failed to authenticate with Spotify');
    }
  }

  async exchangeCodeForToken(code: string): Promise<void> {
    if (!SPOTIFY_CLIENT_SECRET) {
      throw new Error('Spotify client secret not configured. Please set EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET in your environment.');
    }

    try {
      const redirectUri = this.getRedirectUri();
      
      const response = await fetch(discovery.tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`,
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Token exchange failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      this.refreshToken = data.refresh_token;
      this.tokenExpiryTime = Date.now() + (data.expires_in * 1000);

      // Store tokens securely
      await this.storeTokens();
    } catch (error) {
      console.error('Spotify token exchange failed:', error);
      throw new Error('Failed to exchange authorization code for tokens');
    }
  }

  private async storeTokens(): Promise<void> {
    try {
      if (this.accessToken) {
        await AsyncStorage.setItem('spotify_access_token', this.accessToken);
      }
      if (this.refreshToken) {
        await AsyncStorage.setItem('spotify_refresh_token', this.refreshToken);
      }
      if (this.tokenExpiryTime) {
        await AsyncStorage.setItem('spotify_token_expiry', this.tokenExpiryTime.toString());
      }
    } catch (error) {
      console.error('Failed to store Spotify tokens:', error);
    }
  }

  async loadStoredTokens(): Promise<boolean> {
    try {
      const accessToken = await AsyncStorage.getItem('spotify_access_token');
      const refreshToken = await AsyncStorage.getItem('spotify_refresh_token');
      const expiryTime = await AsyncStorage.getItem('spotify_token_expiry');

      if (accessToken && refreshToken) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.tokenExpiryTime = expiryTime ? parseInt(expiryTime) : null;

        // Check if token is expired
        if (this.tokenExpiryTime && Date.now() > this.tokenExpiryTime) {
          console.log('Access token expired, attempting to refresh...');
          try {
            await this.refreshAccessToken();
          } catch (error) {
            console.error('Failed to refresh token:', error);
            return false;
          }
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to load stored tokens:', error);
      return false;
    }
  }

  async refreshAccessToken(): Promise<void> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`,
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: this.refreshToken,
        }),
      });

      if (!response.ok) {
        throw new Error(`Token refresh failed: ${response.status}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;

      if (this.accessToken) {
        await AsyncStorage.setItem('spotify_access_token', this.accessToken);
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw new Error('Failed to refresh Spotify token');
    }
  }

  private async makeAuthenticatedRequest(endpoint: string): Promise<any> {
    if (!this.accessToken) {
      throw new Error('No access token available');
    }

    let response = await fetch(`${SPOTIFY_BASE_URL}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    // Handle token expiration
    if (response.status === 401) {
      await this.refreshAccessToken();
      response = await fetch(`${SPOTIFY_BASE_URL}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      });
    }

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.status}`);
    }

    return response.json();
  }

  async getCurrentUser(): Promise<SpotifyUser> {
    return this.makeAuthenticatedRequest('/me');
  }

  async getTopArtists(
    timeRange: 'short_term' | 'medium_term' | 'long_term' = 'medium_term',
    limit: number = 50
  ): Promise<SpotifyTopArtistsResponse> {
    return this.makeAuthenticatedRequest(
      `/me/top/artists?time_range=${timeRange}&limit=${limit}`
    );
  }

  async getRecentlyPlayed(limit: number = 50): Promise<any> {
    return this.makeAuthenticatedRequest(
      `/me/player/recently-played?limit=${limit}`
    );
  }

  async generateListeningStats(): Promise<SpotifyListeningStats> {
    try {
      const [topArtists, recentlyPlayed] = await Promise.all([
        this.getTopArtists('long_term', 50),
        this.getRecentlyPlayed(50),
      ]);

      // Calculate total playtime (estimated from recent tracks)
      const totalPlaytime = recentlyPlayed.items.reduce((total: number, item: any) => {
        return total + (item.track.duration_ms || 0);
      }, 0);

      // Extract favorite genres from top artists
      const genreCount: { [genre: string]: number } = {};
      topArtists.items.forEach((artist: SpotifyArtist) => {
        artist.genres.forEach((genre: string) => {
          genreCount[genre] = (genreCount[genre] || 0) + 1;
        });
      });

      const favoriteGenres = Object.entries(genreCount)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([genre]) => genre);

      // Calculate top artist playtime (simplified estimation)
      const topArtistPlaytime: { [artistId: string]: number } = {};
      recentlyPlayed.items.forEach((item: any) => {
        const artistId = item.track.artists[0]?.id;
        if (artistId) {
          topArtistPlaytime[artistId] = 
            (topArtistPlaytime[artistId] || 0) + (item.track.duration_ms || 0);
        }
      });

      return {
        topArtists: topArtists.items,
        totalPlaytime,
        favoriteGenres,
        topArtistPlaytime,
      };
    } catch (error) {
      console.error('Failed to generate listening stats:', error);
      throw new Error('Failed to fetch Spotify listening data');
    }
  }

  async logout(): Promise<void> {
    this.accessToken = null;
    this.refreshToken = null;
    await AsyncStorage.removeItem('spotify_access_token');
    await AsyncStorage.removeItem('spotify_refresh_token');
  }

  isAuthenticated(): boolean {
    return !!this.accessToken;
  }
}

export const spotifyService = new SpotifyService();