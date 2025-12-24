// src/components/google/GoogleReviews.tsx
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  Globe, 
  RefreshCw, 
  Link, 
  Star,
  AlertCircle
} from 'lucide-react';
import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function GoogleReviews() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: status, isLoading: statusLoading } = useQuery({
    queryKey: ['google', 'status'],
    queryFn: () => api.google.status(),
  });

  const { data: searchResults, isLoading: searching } = useQuery({
    queryKey: ['google', 'search', searchQuery],
    queryFn: () => api.google.search({ query: searchQuery }),
    enabled: searchQuery.length > 2,
  });

  const connectMutation = useMutation({
    mutationFn: (data: any) => api.google.connect(data),
  });

  const handleConnect = (place: any) => {
    connectMutation.mutate({
      listingId: 'current-listing',
      placeId: place.place_id,
      placeName: place.name,
      address: place.formatted_address,
    });
  };

  if (statusLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full max-w-md" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const isConfigured = status?.data?.apiKeyStatus === 'configured';
  
  // Get search results data safely
  const searchData = searchResults?.data || [];

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="h-6 w-6 text-blue-500" />
              <div>
                <CardTitle>Google Reviews Integration</CardTitle>
                <CardDescription>
                  Connect your Google Business listings to import reviews
                </CardDescription>
              </div>
            </div>
            <Badge variant={isConfigured ? "success" : "destructive"}>
              {isConfigured ? 'Connected' : 'Not Configured'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="text-sm font-medium">Connected Listings</div>
              <div className="text-3xl font-bold">
                {status?.data?.overall?.totalConnected || 0}
              </div>
              <Progress 
                value={(status?.data?.overall?.activeConnections || 0) * 33}
                className="h-2"
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Total Reviews</div>
              <div className="text-3xl font-bold">
                {status?.data?.overall?.totalGoogleReviews || 0}
              </div>
              <div className="text-sm text-muted-foreground">
                Imported from Google
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Sync Status</div>
              <div className="flex items-center gap-2">
                <div className={cn(
                  'h-2 w-2 rounded-full',
                  (status?.data?.overall?.activeConnections || 0) > 0 
                    ? 'bg-green-500 animate-pulse' 
                    : 'bg-yellow-500'
                )} />
                <span>
                  {(status?.data?.overall?.activeConnections || 0) > 0 
                    ? 'Active' 
                    : 'Needs Attention'}
                </span>
              </div>
              <Button variant="outline" size="sm" className="mt-2">
                <RefreshCw className="mr-2 h-3 w-3" />
                Sync Now
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search & Connect */}
      <Card>
        <CardHeader>
          <CardTitle>Connect Google Business</CardTitle>
          <CardDescription>
            Search for your Google Business listing to import reviews
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-3">
              <Input
                placeholder="Search for your business name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <Button>Search</Button>
            </div>

            {searching ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            ) : searchData.length > 0 ? (
              <div className="space-y-3">
                {searchData.map((place: any) => (
                  <div
                    key={place.place_id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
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
                              {place.rating}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              ({place.user_ratings_total} reviews)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {place.alreadyConnected ? (
                        <Badge variant="outline" className="text-green-600">
                          <Link className="mr-1 h-3 w-3" />
                          Connected
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleConnect(place)}
                          disabled={connectMutation.isPending}
                        >
                          {connectMutation.isPending ? (
                            <>
                              <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
                              Connecting...
                            </>
                          ) : (
                            <>
                              <Link className="mr-2 h-3 w-3" />
                              Connect
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : searchQuery.length > 2 && (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No businesses found. Try a different search term.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Connected Listings */}
      <Card>
        <CardHeader>
          <CardTitle>Connected Listings</CardTitle>
          <CardDescription>
            Your Google Business listings that are currently connected
          </CardDescription>
        </CardHeader>
        <CardContent>
          {status?.data?.listings && status.data.listings.length > 0 ? (
            <div className="space-y-4">
              {status.data.listings.map((listing: any) => (
                <div
                  key={listing.listingId}
                  className="flex items-center justify-between p-4 border rounded-lg"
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
                      <div className="text-sm text-muted-foreground">
                        {listing.totalGoogleReviews} Google reviews
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={listing.syncStatus === 'active' ? 'success' : 'warning'}>
                      {listing.syncStatus}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No Google Business listings connected yet.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}