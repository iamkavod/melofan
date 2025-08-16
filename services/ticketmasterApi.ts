import { TICKETMASTER_API_KEY, TICKETMASTER_BASE_URL } from '@env';

export interface TicketmasterEvent {
  id: string;
  name: string;
  type: string;
  url?: string;
  locale: string;
  images: Array<{
    ratio: string;
    url: string;
    width: number;
    height: number;
    fallback: boolean;
  }>;
  sales: {
    public: {
      startDateTime: string;
      startTBD: boolean;
      endDateTime: string;
    };
  };
  dates: {
    start: {
      localDate: string;
      localTime?: string;
      dateTime?: string;
      dateTBD: boolean;
      dateTBA: boolean;
      timeTBA: boolean;
      noSpecificTime: boolean;
    };
    timezone?: string;
    status: {
      code: string;
    };
  };
  classifications: Array<{
    primary: boolean;
    segment: {
      id: string;
      name: string;
    };
    genre: {
      id: string;
      name: string;
    };
    subGenre?: {
      id: string;
      name: string;
    };
  }>;
  _embedded?: {
    venues: Array<{
      name: string;
      type: string;
      id: string;
      url?: string;
      locale: string;
      distance?: number;
      units?: string;
      postalCode?: string;
      timezone?: string;
      city: {
        name: string;
      };
      state?: {
        name: string;
        stateCode: string;
      };
      country: {
        name: string;
        countryCode: string;
      };
      address?: {
        line1: string;
      };
      location?: {
        longitude: string;
        latitude: string;
      };
    }>;
    attractions?: Array<{
      name: string;
      type: string;
      id: string;
      url?: string;
      locale: string;
      images: Array<{
        ratio: string;
        url: string;
        width: number;
        height: number;
        fallback: boolean;
      }>;
      classifications: Array<{
        primary: boolean;
        segment: {
          id: string;
          name: string;
        };
        genre: {
          id: string;
          name: string;
        };
        subGenre?: {
          id: string;
          name: string;
        };
      }>;
    }>;
  };
  priceRanges?: Array<{
    type: string;
    currency: string;
    min: number;
    max: number;
  }>;
  pleaseNote?: string;
  accessibility?: {
    ticketLimit?: number;
  };
  ageRestrictions?: {
    legalAgeEnforced: boolean;
  };
  ticketLimit?: {
    info: string;
  };
}

export interface TicketmasterSearchResponse {
  _embedded?: {
    events: TicketmasterEvent[];
  };
  _links: {
    self: {
      href: string;
    };
    next?: {
      href: string;
    };
    prev?: {
      href: string;
    };
  };
  page: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

export interface UserAttendanceRecord {
  eventId: string;
  eventName: string;
  attendanceDate: string;
  venue: string;
  artist: string;
  verificationStatus: 'pending' | 'verified' | 'failed';
  ticketConfirmation?: string;
}

export class TicketmasterService {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = TICKETMASTER_BASE_URL;
    this.apiKey = TICKETMASTER_API_KEY;
  }

  private async makeRequest(endpoint: string, params: Record<string, string> = {}): Promise<any> {
    try {
      const url = new URL(`${this.baseUrl}${endpoint}`);
      
      // Add API key and common parameters
      url.searchParams.append('apikey', this.apiKey);
      
      // Add additional parameters
      Object.entries(params).forEach(([key, value]) => {
        if (value) {
          url.searchParams.append(key, value);
        }
      });

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Invalid API key');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded');
        } else {
          throw new Error(`Ticketmaster API error: ${response.status}`);
        }
      }

      return await response.json();
    } catch (error) {
      console.error('Ticketmaster API request failed:', error);
      throw error;
    }
  }

  async searchEvents(params: {
    keyword?: string;
    attractionId?: string;
    venueId?: string;
    city?: string;
    stateCode?: string;
    countryCode?: string;
    radius?: string;
    unit?: 'miles' | 'km';
    locale?: string;
    size?: string;
    page?: string;
    sort?: string;
    startDateTime?: string;
    endDateTime?: string;
    classificationName?: string;
    classificationId?: string;
    segmentId?: string;
    segmentName?: string;
    genreId?: string;
    subGenreId?: string;
  } = {}): Promise<TicketmasterSearchResponse> {
    return this.makeRequest('/events', params);
  }

  async getEventById(eventId: string): Promise<TicketmasterEvent> {
    const response = await this.makeRequest(`/events/${eventId}`);
    return response;
  }

  async searchEventsByArtist(artistName: string, limit: number = 20): Promise<TicketmasterEvent[]> {
    try {
      const response = await this.searchEvents({
        keyword: artistName,
        classificationName: 'Music',
        size: limit.toString(),
        sort: 'date,asc',
      });

      return response._embedded?.events || [];
    } catch (error) {
      console.error('Failed to search events by artist:', error);
      throw new Error('Failed to fetch events for artist');
    }
  }

  async searchUpcomingEvents(
    city?: string, 
    stateCode?: string, 
    countryCode: string = 'US',
    limit: number = 50
  ): Promise<TicketmasterEvent[]> {
    try {
      const today = new Date().toISOString().split('T')[0] + 'T00:00:00Z';
      
      const params: any = {
        size: limit.toString(),
        sort: 'date,asc',
        startDateTime: today,
        countryCode,
      };

      if (city) params.city = city;
      if (stateCode) params.stateCode = stateCode;

      const response = await this.searchEvents(params);
      return response._embedded?.events || [];
    } catch (error) {
      console.error('Failed to search upcoming events:', error);
      throw new Error('Failed to fetch upcoming events');
    }
  }

  async verifyEventAttendance(
    eventId: string, 
    userProof: {
      ticketConfirmation?: string;
      email?: string;
      purchaseDate?: string;
    }
  ): Promise<UserAttendanceRecord> {
    try {
      // Get event details
      const event = await this.getEventById(eventId);
      
      // In a real implementation, this would involve:
      // 1. Checking user's email against event ticket sales
      // 2. Validating ticket confirmation numbers
      // 3. Cross-referencing with venue check-in systems
      // For demo purposes, we'll simulate verification
      
      const attendanceRecord: UserAttendanceRecord = {
        eventId: event.id,
        eventName: event.name,
        attendanceDate: event.dates.start.localDate,
        venue: event._embedded?.venues?.[0]?.name || 'Unknown Venue',
        artist: event._embedded?.attractions?.[0]?.name || 'Unknown Artist',
        verificationStatus: 'pending',
        ticketConfirmation: userProof.ticketConfirmation,
      };

      // Simulate verification logic
      if (userProof.ticketConfirmation && userProof.email) {
        // In production, verify against Ticketmaster's database
        attendanceRecord.verificationStatus = 'verified';
      } else {
        attendanceRecord.verificationStatus = 'failed';
      }

      return attendanceRecord;
    } catch (error) {
      console.error('Event attendance verification failed:', error);
      throw new Error('Failed to verify event attendance');
    }
  }

  async getUserEventHistory(
    userEmail: string, 
    startDate?: string, 
    endDate?: string
  ): Promise<UserAttendanceRecord[]> {
    // This would require integration with Ticketmaster's order API
    // which requires special partnership agreements
    // For demo purposes, we'll return mock data
    
    const mockHistory: UserAttendanceRecord[] = [
      {
        eventId: 'mock-event-1',
        eventName: 'Taylor Swift | The Eras Tour',
        attendanceDate: '2024-07-15',
        venue: 'MetLife Stadium',
        artist: 'Taylor Swift',
        verificationStatus: 'verified',
        ticketConfirmation: 'TM123456789',
      },
      {
        eventId: 'mock-event-2',
        eventName: 'Coldplay: Music of the Spheres World Tour',
        attendanceDate: '2024-06-20',
        venue: 'Madison Square Garden',
        artist: 'Coldplay',
        verificationStatus: 'verified',
        ticketConfirmation: 'TM987654321',
      },
    ];

    return mockHistory;
  }

  async getPopularArtists(
    genre?: string, 
    limit: number = 20
  ): Promise<Array<{ id: string; name: string; genre: string }>> {
    try {
      const params: any = {
        size: limit.toString(),
        classificationName: 'Music',
      };

      if (genre) {
        params.genreId = genre;
      }

      const response = await this.searchEvents(params);
      const events = response._embedded?.events || [];

      // Extract unique artists from events
      const artistMap = new Map();
      events.forEach(event => {
        event._embedded?.attractions?.forEach(attraction => {
          if (!artistMap.has(attraction.id)) {
            artistMap.set(attraction.id, {
              id: attraction.id,
              name: attraction.name,
              genre: attraction.classifications?.[0]?.genre?.name || 'Unknown',
            });
          }
        });
      });

      return Array.from(artistMap.values()).slice(0, limit);
    } catch (error) {
      console.error('Failed to get popular artists:', error);
      throw new Error('Failed to fetch popular artists');
    }
  }

  // Helper method to extract attendance stats for leaderboard
  async generateAttendanceStats(userEmail: string): Promise<{
    totalEvents: number;
    uniqueArtists: number;
    favoriteVenues: string[];
    recentAttendance: UserAttendanceRecord[];
  }> {
    try {
      const history = await this.getUserEventHistory(userEmail);
      
      const uniqueArtists = new Set(history.map(record => record.artist)).size;
      
      const venueCount: { [venue: string]: number } = {};
      history.forEach(record => {
        venueCount[record.venue] = (venueCount[record.venue] || 0) + 1;
      });
      
      const favoriteVenues = Object.entries(venueCount)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([venue]) => venue);

      return {
        totalEvents: history.length,
        uniqueArtists,
        favoriteVenues,
        recentAttendance: history.slice(0, 5),
      };
    } catch (error) {
      console.error('Failed to generate attendance stats:', error);
      throw new Error('Failed to calculate attendance statistics');
    }
  }
}

export const ticketmasterService = new TicketmasterService();