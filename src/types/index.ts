// src/types/index.ts
export interface ApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface GoogleReview {
  author_name: string;
  rating: number;
  text: string;
  time: number;
  relative_time_description: string;
  profile_photo_url?: string;
}

export interface GooglePlace {
  place_id: string;
  name: string;
  formatted_address?: string;
  rating?: number;
  user_ratings_total?: number;
  inDatabase?: boolean;
  alreadyConnected?: boolean;
}

export interface GoogleReviewsResponse {
  placeId: string;
  reviews: GoogleReview[];
  statistics: {
    total: number;
    averageRating: number;
    byRating: {
      5: number;
      4: number;
      3: number;
      2: number;
      1: number;
    };
  };
  source: string;
  isMockData: boolean;
  lastUpdated?: string;
  note?: string;
}

export interface GoogleIntegrationStatus {
  overall: {
    totalConnected: number;
    activeConnections: number;
    needsAttention: number;
    totalGoogleReviews: number;
    isApiConfigured: boolean;
    apiStatus: string;
  };
  listings: Array<{
    listingId: string;
    listingName: string;
    googlePlaceId: string;
    totalGoogleReviews: number;
    lastSync: string | null;
    syncStatus: 'active' | 'stale';
    needsAttention: boolean;
    isConfigured: boolean;
  }>;
  apiKeyStatus: string;
}
export interface DashboardStats {
  totals: {
    reviews: number;
    approved: number;
    pending: number;
    listings: number;
    channels: number;
  };
  averages: {
    rating: number;
    approvalRate: number;
  };
  recent: {
    last7Days: number;
    newReviews: number;
  };
  health: {
    responseRate: number;
    issues: number;
  };
}

export interface PropertyPerformance {
  listingId: string;
  listingName: string;
  address: string;
  totalReviews: number;
  averageRating: number;
  sentimentScore: number;
  categoryAverages: Array<{
    category: string;
    averageRating: number;
    count: number;
  }>;
  channelBreakdown: Record<string, number>;
  issues: Array<{
    category: string;
    pattern: string;
    count: number;
    severity: 'high' | 'medium' | 'low';
    description: string;
  }>;
  recommendations: string[];
  trends: {
    ratingChange: number;
    reviewCountChange: number;
  };
}

export interface PerformanceData {
  timeframe: {
    start: string;
    end: string;
  };
  overall: {
    totalProperties: number;
    totalReviews: number;
    averageRating: number;
    topPerforming: PropertyPerformance[];
    needsAttention: PropertyPerformance[];
  };
  properties: PropertyPerformance[];
}

export interface Issue {
  type: string;
  priority: 'high' | 'medium' | 'low';
  reviewId: string;
  listingId: string;
  guestName: string;
  description: string;
  details: string;
  submittedAt: string;
  category: string;
}

export interface IssuesData {
  totalIssues: number;
  byPriority: {
    high: number;
    medium: number;
    low: number;
  };
  byCategory: Array<{
    listingId: string;
    category: string;
    issues: Issue[];
    count: number;
    priorityCounts: {
      high: number;
      medium: number;
      low: number;
    };
  }>;
  recentIssues: Issue[];
}

export interface Review {
  _id: string;
  externalId: string;
  type: string;
  status: string;
  rating: number | null;
  publicReview: string;
  reviewCategory: Array<{
    category: string;
    rating: number;
  }>;
  submittedAt: string;
  guestName: string;
  listingName: string;
  listingId: string;
  channel: string;
  isApproved: boolean;
  isPublic: boolean;
  managerNotes?: string;
  sentimentScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewsResponse {
  data: Review[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface TrendData {
  date: string;
  avgRating: number;
  totalReviews: number;
  positivePercentage: number;
  negativePercentage: number;
}

export interface PerformanceProperty {
  listingId: string;
  listingName: string;
  address: string;
  totalReviews: number;
  averageRating: number;
  sentimentScore: number;
  categoryAverages: Array<{
    category: string;
    averageRating: number;
    count: number;
  }>;
  channelBreakdown: Record<string, number>;
  issues: Array<{
    category: string;
    pattern: string;
    count: number;
    severity: 'high' | 'medium' | 'low';
    description: string;
  }>;
  recommendations: string[];
  trends: {
    ratingChange: number;
    reviewCountChange: number;
  };
}


export type DateRange = {
  from?: Date;
  to?: Date;
};

export interface DashboardQueryParams {
  timeframe?: string;
  listingIds?: string;
  compare?: boolean | string;
  metric?: string;
  interval?: string;
  priority?: string;
}

export interface ReviewsQueryParams {
  listingId?: string;
  startDate?: string;
  endDate?: string;
  minRating?: number | string;
  maxRating?: number | string;
  category?: string;
  isApproved?: boolean | string;
  channel?: string;
  page?: number | string;
  limit?: number | string;
}