// src/api/client.ts
import axios from 'axios';
import type {
  ApiResponse,
  DashboardStats,
  PerformanceData,
  IssuesData,
  ReviewsResponse,
  TrendData,
  Review
} from '@/types/index';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// API endpoints
export const api = {
  reviews: {
    getAll: (params?: any): Promise<ApiResponse<ReviewsResponse>> => 
      apiClient.get('/api/reviews/hostaway', { params }),
    sync: (): Promise<ApiResponse<{ imported: number; updated: number }>> => 
      apiClient.post('/api/reviews/sync'),
    update: (id: string, data: any): Promise<ApiResponse<Review>> => 
      apiClient.patch(`/api/reviews/${id}`, data),
    getPublic: (listingId: string): Promise<ApiResponse<Review[]>> => 
      apiClient.get(`/api/reviews/public/${listingId}`),
    getStats: (params?: any): Promise<ApiResponse<any>> => 
      apiClient.get('/api/reviews/dashboard/stats', { params }),
    exportReviews: (params?: any): Promise<any> => 
      apiClient.get('/api/reviews/export', { params }),
    getSummary: (params?: any): Promise<ApiResponse<any>> => 
      apiClient.get('/api/reviews/summary', { params }),
    analyze: (data?: any): Promise<ApiResponse<any>> => 
      apiClient.post('/api/reviews/analyze', data),
    getMetadata: (): Promise<ApiResponse<any>> => 
      apiClient.get('/api/reviews/metadata'),
  },
  dashboard: {
    performance: (params?: any): Promise<ApiResponse<PerformanceData>> => 
      apiClient.get('/api/dashboard/performance', { params }),
    trends: (params?: any): Promise<ApiResponse<TrendData[]>> => 
      apiClient.get('/api/dashboard/trends', { params }),
    issues: (params?: any): Promise<ApiResponse<IssuesData>> => 
      apiClient.get('/api/dashboard/issues', { params }),
    quickStats: (params?: any): Promise<ApiResponse<DashboardStats>> => 
      apiClient.get('/api/dashboard/quick-stats', { params }),
  },
  google: {
    connect: (data: any): Promise<ApiResponse<any>> => 
      apiClient.post('/api/google/connect', data),
    status: (): Promise<ApiResponse<any>> => 
      apiClient.get('/api/google/integration-status'),
    reviews: (params?: any): Promise<ApiResponse<any>> => 
      apiClient.get('/api/google/reviews', { params }),
    search: (params?: any): Promise<ApiResponse<any>> => 
      apiClient.get('/api/google/search', { params }),
  },
  health: {
    check: (): Promise<ApiResponse<any>> => 
      apiClient.get('/health'),
  },
};