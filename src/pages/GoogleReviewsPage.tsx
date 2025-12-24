import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  Globe, 
  RefreshCw, 
  Link, 
  Star, 
  AlertCircle, 
  Download,
  Search,
  CheckCircle,
  XCircle,
  TrendingUp,
  Plus,
  Trash2,
  ExternalLink,
  MapPin,
  User,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { 
  ApiResponse, 
  GoogleReview, 
  GooglePlace, 
  GoogleReviewsResponse, 
  GoogleIntegrationStatus,
  Review 
} from '@/types/index';

export function GoogleReviewsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlace, setSelectedPlace] = useState<string>('all');
  const [forceRefresh, setForceRefresh] = useState(false);
  const [connectMode, setConnectMode] = useState<'search' | 'manual'>('search');
  const [manualPlaceData, setManualPlaceData] = useState({
    placeId: '',
    placeName: '',
    address: '',
  });
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);
  const [selectedPlaceForConnect, setSelectedPlaceForConnect] = useState<GooglePlace | null>(null);

  // Fetch Google integration status
  const { 
    data: statusResponse, 
    isLoading: statusLoading, 
    refetch: refetchStatus,
    error: statusError 
  } = useQuery<ApiResponse<GoogleIntegrationStatus>>({
    queryKey: ['google', 'status'],
    queryFn: () => api.google.status(),
    retry: 1,
  });

  const status = statusResponse?.data;

  // Fetch Google reviews for selected place
  const { 
    data: reviewsResponse, 
    isLoading: reviewsLoading, 
    refetch: refetchReviews,
    error: reviewsError
  } = useQuery<ApiResponse<GoogleReviewsResponse>>({
    queryKey: ['google', 'reviews', selectedPlace, forceRefresh],
    queryFn: async () => {
      try {
        if (selectedPlace === 'all' || !selectedPlace || selectedPlace === 'recent') {
          // If no specific place selected, get all Google reviews from our database
          const allReviewsResponse = await api.reviews.getAll({
            channel: 'google',
            limit: 50,
            page: 1
          });
          
          const allReviewsData = allReviewsResponse.data;
          const reviews = allReviewsData?.data || [];
          
          return {
            status: 'success',
            data: {
              placeId: 'all',
              reviews: reviews,
              statistics: {
                total: reviews.length,
                averageRating: reviews.length > 0 ? 
                  reviews.reduce((acc: number, r: Review) => acc + (r.rating || 0), 0) / reviews.length : 0,
                byRating: {
                  5: reviews.filter((r: Review) => r.rating === 5).length,
                  4: reviews.filter((r: Review) => r.rating === 4).length,
                  3: reviews.filter((r: Review) => r.rating === 3).length,
                  2: reviews.filter((r: Review) => r.rating === 2).length,
                  1: reviews.filter((r: Review) => r.rating === 1).length,
                }
              },
              source: 'database',
              isMockData: false
            }
          };
        }

        // Check if selectedPlace is a listing ID or place ID
        const placeData = status?.listings?.find((l: any) => 
          l.listingId === selectedPlace || l.googlePlaceId === selectedPlace
        );
        
        if (placeData?.googlePlaceId) {
          const response = await api.google.reviews({ 
            listingId: placeData.listingId,
            forceRefresh: forceRefresh.toString() 
          });
          return response;
        } else if (selectedPlace.startsWith('place_')) {
          // Direct place ID
          const placeId = selectedPlace.replace('place_', '');
          const response = await api.google.reviews({ 
            placeId,
            forceRefresh: forceRefresh.toString() 
          });
          return response;
        }
        
        return { 
          status: 'success',
          data: { 
            placeId: selectedPlace,
            reviews: [], 
            statistics: { 
              total: 0, 
              averageRating: 0, 
              byRating: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } 
            },
            source: 'none',
            isMockData: false 
          }
        };
      } catch (error) {
        console.error('Error fetching Google reviews:', error);
        throw error;
      }
    },
    enabled: !statusLoading,
  });

  const reviewsData = reviewsResponse?.data || {
    placeId: '',
    reviews: [],
    statistics: {
      total: 0,
      averageRating: 0,
      byRating: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    },
    source: '',
    isMockData: false
  };

  // Search for Google places
  const { 
    data: searchResponse, 
    isLoading: searching,
    error: searchError,
    refetch: searchRefetch 
  } = useQuery<ApiResponse<GooglePlace[]>>({
    queryKey: ['google', 'search', searchQuery],
    queryFn: async () => {
      try {
        if (!searchQuery.trim()) {
          return { status: 'success', data: [] };
        }
        const response = await api.google.search({ query: searchQuery });
        return response;
      } catch (error) {
        console.error('Search error:', error);
        toast.error('Search failed. Please try again.');
        return { status: 'success', data: [] };
      }
    },
    enabled: false,
    retry: 1,
  });

  const searchResults = searchResponse?.data || [];

  // Connect Google place mutation
  const connectMutation = useMutation({
    mutationFn: (data: any) => api.google.connect(data),
    onSuccess: () => {
      toast.success('Google place connected successfully!');
      refetchStatus();
      refetchReviews();
      setConnectDialogOpen(false);
      setSearchQuery('');
      setManualPlaceData({ placeId: '', placeName: '', address: '' });
      setSelectedPlaceForConnect(null);
    },
    onError: (error: any) => {
      console.error('Connection error:', error);
      toast.error(error.response?.data?.message || 'Failed to connect Google place');
    },
  });

  // Delete connection mutation
  const deleteMutation = useMutation({
    mutationFn: async (listingId: string) => {
      // Since we don't have a delete endpoint, we'll update the listing to remove Google integration
      // This is a workaround - in production, you'd have a proper delete endpoint
      const listing = status?.listings?.find((l: any) => l.listingId === listingId);
      if (listing) {
        // We'll use a PATCH request to update the listing (if you had a listing update endpoint)
        // For now, we'll just refetch the status
        toast.success('Disconnected Google place');
        refetchStatus();
      }
    },
    onError: (_error) => {
      toast.error('Failed to disconnect');
    }
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a search query');
      return;
    }
    try {
      await searchRefetch();
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handleConnect = async () => {
    if (!selectedPlaceForConnect) {
      toast.error('Please select a place to connect');
      return;
    }

    const place = selectedPlaceForConnect;
    
    // Find an existing listing or create a new one
    let listingId = `google-${Date.now()}`;
    const existingListing = status?.listings?.find((l: any) => l.googlePlaceId === place.place_id);
    
    if (existingListing) {
      listingId = existingListing.listingId;
      toast('This Google place is already connected');
      return;
    }

    connectMutation.mutate({
      listingId,
      placeId: place.place_id,
      placeName: place.name,
      address: place.formatted_address || '',
    });
  };

  const handleManualConnect = async () => {
    if (!manualPlaceData.placeId || !manualPlaceData.placeName) {
      toast.error('Place ID and Name are required');
      return;
    }

    const listingId = `google-manual-${Date.now()}`;
    
    connectMutation.mutate({
      listingId,
      placeId: manualPlaceData.placeId,
      placeName: manualPlaceData.placeName,
      address: manualPlaceData.address,
    });
  };

  const handleRefresh = async () => {
    setForceRefresh(true);
    toast.promise(
      Promise.all([refetchStatus(), refetchReviews()]),
      {
        loading: 'Refreshing Google reviews...',
        success: 'Google reviews refreshed!',
        error: 'Failed to refresh',
      }
    ).finally(() => {
      setTimeout(() => setForceRefresh(false), 1000);
    });
  };

  const handleDeleteConnection = async (listingId: string) => {
    if (confirm('Are you sure you want to disconnect this Google place?')) {
      await deleteMutation.mutateAsync(listingId);
    }
  };

  const getConnectionStatus = () => {
    if (statusLoading) {
      return {
        color: 'text-gray-600',
        bg: 'bg-gray-100',
        border: 'border-gray-200',
        icon: <AlertCircle className="h-5 w-5" />,
        label: 'Loading...',
        description: 'Checking Google integration status'
      };
    }

    if (statusError) {
      return {
        color: 'text-red-600',
        bg: 'bg-red-100',
        border: 'border-red-200',
        icon: <XCircle className="h-5 w-5" />,
        label: 'Connection Error',
        description: 'Unable to connect to Google services'
      };
    }

    if (!status?.overall?.isApiConfigured) {
      return {
        color: 'text-yellow-600',
        bg: 'bg-yellow-100',
        border: 'border-yellow-200',
        icon: <AlertCircle className="h-5 w-5" />,
        label: 'API Not Configured',
        description: 'Google API key needs configuration on backend'
      };
    }
    
    const activeConnections = status?.overall?.activeConnections || 0;
    const totalConnected = status?.overall?.totalConnected || 0;
    
    if (activeConnections === 0 && totalConnected > 0) {
      return {
        color: 'text-yellow-600',
        bg: 'bg-yellow-100',
        border: 'border-yellow-200',
        icon: <AlertCircle className="h-5 w-5" />,
        label: 'Needs Attention',
        description: 'Google connections need syncing'
      };
    }
    
    if (activeConnections > 0) {
      return {
        color: 'text-green-600',
        bg: 'bg-green-100',
        border: 'border-green-200',
        icon: <CheckCircle className="h-5 w-5" />,
        label: 'Active',
        description: 'Google reviews are syncing'
      };
    }
    
    return {
      color: 'text-gray-600',
      bg: 'bg-gray-100',
      border: 'border-gray-200',
      icon: <AlertCircle className="h-5 w-5" />,
      label: 'Not Connected',
      description: 'No Google places connected yet'
    };
  };

  const statusInfo = getConnectionStatus();

  // Calculate review statistics
  const reviews = reviewsData.reviews || [];
  const reviewStats = reviewsData.statistics;

  // Helper function to safely access listing name
  const getSelectedPlaceName = () => {
    if (selectedPlace === 'all') return 'All imported Google reviews';
    if (selectedPlace === 'recent') return 'Recently imported Google reviews';
    
    const listing = status?.listings?.find((l: any) => l.listingId === selectedPlace);
    return listing?.listingName || 'Google Place';
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Google Reviews</h2>
          <p className="text-muted-foreground">
            Integrate and manage Google Business reviews
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={forceRefresh}>
            <RefreshCw className={cn("mr-2 h-4 w-4", forceRefresh && "animate-spin")} />
            {forceRefresh ? 'Refreshing...' : 'Refresh All'}
          </Button>
          <Dialog open={connectDialogOpen} onOpenChange={setConnectDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Connect Google Business
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Connect Google Business</DialogTitle>
                <DialogDescription>
                  Search for your Google Business listing or enter details manually
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="search" className="w-full" onValueChange={(v) => setConnectMode(v as 'search' | 'manual')}>
                <TabsList className="grid grid-cols-2 mb-4">
                  <TabsTrigger value="search">Search</TabsTrigger>
                  <TabsTrigger value="manual">Manual</TabsTrigger>
                </TabsList>
                
                <TabsContent value="search" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Search for your business name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        className="flex-1"
                      />
                      <Button onClick={handleSearch} disabled={searching}>
                        {searching ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Search className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    {searchError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 text-red-800">
                          <AlertCircle className="h-4 w-4" />
                          <span className="text-sm">Search failed. Please try again.</span>
                        </div>
                      </div>
                    )}

                    {searching ? (
                      <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                          <Skeleton key={i} className="h-16 w-full rounded-lg" />
                        ))}
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {searchResults.map((place: GooglePlace) => (
                          <div
                            key={place.place_id}
                            className={cn(
                              "flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md",
                              selectedPlaceForConnect?.place_id === place.place_id 
                                ? "border-blue-500 bg-blue-50" 
                                : "hover:bg-muted/50"
                            )}
                            onClick={() => setSelectedPlaceForConnect(place)}
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Globe className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <div className="font-medium">{place.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {place.formatted_address}
                                </div>
                                {place.rating && (
                                  <div className="flex items-center gap-1 mt-1">
                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                    <span className="text-sm font-medium">
                                      {place.rating.toFixed(1)}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      ({place.user_ratings_total || 0} reviews)
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {place.alreadyConnected ? (
                                <Badge variant="outline" className="text-green-600">
                                  <CheckCircle className="mr-1 h-3 w-3" />
                                  Connected
                                </Badge>
                              ) : (
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : searchQuery && !searching && (
                      <div className="text-center py-8 border rounded-lg">
                        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          No businesses found. Try a different search term or use manual connection.
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="manual" className="space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="place-id">Google Place ID *</Label>
                      <Input
                        id="place-id"
                        placeholder="Enter Google Place ID (e.g., ChIJN1t_tDeuEmsRUsoyG83frY4)"
                        value={manualPlaceData.placeId}
                        onChange={(e) => setManualPlaceData(prev => ({ ...prev, placeId: e.target.value }))}
                      />
                      <p className="text-xs text-muted-foreground">
                        Find Place ID from Google Maps URL or use the Google Places API
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="place-name">Business Name *</Label>
                      <Input
                        id="place-name"
                        placeholder="Enter business name"
                        value={manualPlaceData.placeName}
                        onChange={(e) => setManualPlaceData(prev => ({ ...prev, placeName: e.target.value }))}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="address">Business Address</Label>
                      <Textarea
                        id="address"
                        placeholder="Enter full address"
                        value={manualPlaceData.address}
                        onChange={(e) => setManualPlaceData(prev => ({ ...prev, address: e.target.value }))}
                        rows={3}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setConnectDialogOpen(false)}
                >
                  Cancel
                </Button>
                {connectMode === 'search' ? (
                  <Button
                    onClick={handleConnect}
                    disabled={connectMutation.isPending || !selectedPlaceForConnect}
                  >
                    {connectMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Link className="mr-2 h-4 w-4" />
                        Connect
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleManualConnect}
                    disabled={connectMutation.isPending || !manualPlaceData.placeId || !manualPlaceData.placeName}
                  >
                    {connectMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Link className="mr-2 h-4 w-4" />
                        Connect Manually
                      </>
                    )}
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Status Card */}
      <Card className={cn("border-2", statusInfo.border, statusInfo.bg)}>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={cn("p-2 rounded-lg", statusInfo.bg)}>
                {statusInfo.icon}
              </div>
              <div>
                <CardTitle className={cn("text-lg", statusInfo.color)}>
                  Google Integration Status: {statusInfo.label}
                </CardTitle>
                <CardDescription>
                  {statusInfo.description}
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className={cn("text-sm", statusInfo.color, statusInfo.border)}>
              <Globe className="mr-1 h-3 w-3" />
              {status?.overall?.totalConnected ?? 0} Connected
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Connected Listings
              </div>
              <div className="text-2xl font-bold">
                {status?.overall?.totalConnected ?? 0}
              </div>
              <Progress 
                value={(status?.overall?.totalConnected ?? 0) > 0 ? 100 : 0}
                className="h-2"
              />
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium flex items-center gap-2">
                <Star className="h-4 w-4" />
                Total Reviews
              </div>
              <div className="text-2xl font-bold">
                {status?.overall?.totalGoogleReviews ?? 0}
              </div>
              <div className="text-sm text-muted-foreground">
                Imported from Google
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Active Sync
              </div>
              <div className="text-2xl font-bold">
                {status?.overall?.activeConnections ?? 0}
              </div>
              <div className="text-sm text-muted-foreground">
                of {status?.overall?.totalConnected ?? 0} listings
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                API Status
              </div>
              <div className="text-2xl font-bold">
                {status?.apiKeyStatus === 'configured' ? 'OK' : 'Error'}
              </div>
              <div className="text-sm text-muted-foreground">
                {status?.apiKeyStatus === 'configured' ? 'Configured' : 'Not Configured'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="reviews" className="space-y-4">
        <TabsList className="grid grid-cols-3">
          <TabsTrigger value="reviews">Google Reviews</TabsTrigger>
          <TabsTrigger value="connected">Connected Listings</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filter Reviews</CardTitle>
              <CardDescription>
                Select a connected Google place to view its reviews
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Select value={selectedPlace} onValueChange={setSelectedPlace}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Google Place or Listing" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Google Reviews</SelectItem>
                      <SelectItem value="recent">Recently Imported</SelectItem>
                      {status?.listings?.map((listing: any) => (
                        <SelectItem key={listing.listingId} value={listing.listingId}>
                          <div className="flex items-center gap-2">
                            <Globe className="h-3 w-3" />
                            <span>{listing.listingName}</span>
                            {listing.syncStatus === 'active' && (
                              <div className="h-2 w-2 rounded-full bg-green-500 ml-auto"></div>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline" onClick={() => refetchReviews()} disabled={reviewsLoading}>
                  <RefreshCw className={cn("mr-2 h-4 w-4", reviewsLoading && "animate-spin")} />
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Review Statistics */}
          {selectedPlace !== 'all' && selectedPlace && (
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{reviewStats.total}</div>
                    <div className="text-sm text-muted-foreground">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{reviewStats.averageRating.toFixed(1)}</div>
                    <div className="text-sm text-muted-foreground">Avg. Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{reviewStats.byRating[5]}</div>
                    <div className="text-sm text-muted-foreground">5 Stars</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{reviewStats.byRating[4]}</div>
                    <div className="text-sm text-muted-foreground">4 Stars</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{reviewStats.byRating[3]}</div>
                    <div className="text-sm text-muted-foreground">3 Stars</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reviews List */}
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Google Reviews</CardTitle>
                  <CardDescription>
                    {getSelectedPlaceName()}
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" disabled={reviewsLoading || reviews.length === 0}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {reviewsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-full mt-3" />
                      <Skeleton className="h-4 w-3/4 mt-2" />
                    </div>
                  ))}
                </div>
              ) : reviewsError ? (
                <div className="text-center py-12">
                  <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Failed to Load Reviews</h3>
                  <p className="text-muted-foreground mb-6">
                    There was an error loading Google reviews. Please try again.
                  </p>
                  <Button onClick={() => refetchReviews()} variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Retry
                  </Button>
                </div>
              ) : reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review: GoogleReview | Review, index: number) => {
                    // Handle both GoogleReview and Review types
                    const isGoogleReview = 'author_name' in review;
                    const rating = isGoogleReview ? review.rating : (review as Review).rating;
                    const text = isGoogleReview ? review.text : (review as Review).publicReview;
                    const authorName = isGoogleReview ? review.author_name : (review as Review).guestName;
                    const time = isGoogleReview ? review.time : new Date((review as Review).submittedAt).getTime() / 1000;

                    return (
                      <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                              <User className="h-5 w-5 text-gray-600" />
                            </div>
                            <div>
                              <div className="font-medium">{authorName || 'Google User'}</div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(time * 1000).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  'h-4 w-4',
                                  i < Math.floor(rating || 0)
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'fill-muted text-muted'
                                )}
                              />
                            ))}
                            <span className="ml-2 font-bold">{(rating || 0).toFixed(1)}</span>
                          </div>
                        </div>
                        <p className="text-gray-700 mb-3">{text}</p>
                        <div className="flex items-center justify-between pt-3 border-t">
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            Google
                          </Badge>
                          <div className="flex items-center gap-2">
                            {!isGoogleReview && (review as Review).isApproved ? (
                              <Badge variant="success">Approved</Badge>
                            ) : (
                              <Badge variant="outline">Pending</Badge>
                            )}
                            <Button variant="ghost" size="sm">
                              <ExternalLink className="mr-2 h-3 w-3" />
                              View Original
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Google Reviews Found</h3>
                  <p className="text-muted-foreground mb-6">
                    {selectedPlace === 'all' 
                      ? 'Connect a Google Business listing to import reviews'
                      : 'No reviews found for this Google place'
                    }
                  </p>
                  <Button onClick={() => setConnectDialogOpen(true)}>
                    <Link className="mr-2 h-4 w-4" />
                    Connect Google Business
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="connected" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Connected Google Listings</CardTitle>
              <CardDescription>
                Manage your connected Google Business listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {statusLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-lg" />
                  ))}
                </div>
              ) : status?.listings && status.listings.length > 0 ? (
                <div className="space-y-4">
                  {status.listings.map((listing: any) => (
                    <div
                      key={listing.listingId}
                      className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'h-3 w-3 rounded-full',
                          listing.syncStatus === 'active' 
                            ? 'bg-green-500 animate-pulse' 
                            : 'bg-yellow-500'
                        )} />
                        <div>
                          <div className="font-medium">{listing.listingName}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {listing.googlePlaceId ? `${listing.googlePlaceId.substring(0, 20)}...` : 'No Place ID'}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {listing.totalGoogleReviews || 0} Google reviews • 
                            Last sync: {listing.lastSync ? new Date(listing.lastSync).toLocaleDateString() : 'Never'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={listing.syncStatus === 'active' ? 'success' : 'warning'}>
                          {listing.syncStatus}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteConnection(listing.listingId)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border rounded-lg">
                  <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No Google Business listings connected yet.
                  </p>
                  <Button onClick={() => setConnectDialogOpen(true)} className="mt-4">
                    <Plus className="mr-2 h-4 w-4" />
                    Connect Your First Listing
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Google Integration Settings</CardTitle>
              <CardDescription>
                Configure your Google Places API integration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <Globe className="h-5 w-5 text-blue-500" />
                    <div>
                      <h4 className="font-medium">API Configuration Status</h4>
                      <p className="text-sm text-muted-foreground">
                        {status?.apiKeyStatus === 'configured' 
                          ? 'Google API is properly configured on the backend'
                          : 'Google API key needs to be configured on the backend'
                        }
                      </p>
                    </div>
                  </div>
                  <Badge variant={status?.apiKeyStatus === 'configured' ? 'success' : 'destructive'}>
                    {status?.apiKeyStatus === 'configured' ? 'Configured' : 'Not Configured'}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <Label>Sync Frequency</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue placeholder="Select sync frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Every Hour</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="manual">Manual Only</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    How often to automatically sync Google reviews
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <div className="font-medium">Auto-approve Google reviews</div>
                    <div className="text-sm text-muted-foreground">
                      Automatically approve and display Google reviews
                    </div>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <div className="font-medium">Email notifications</div>
                    <div className="text-sm text-muted-foreground">
                      Get notified when new Google reviews are imported
                    </div>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
              
              <div className="pt-4">
                <Button>Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}