// src/pages/ReviewsPage.tsx - QUICK FIX
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Search,
  Filter,
  Download,
  Star,
  ChevronDown,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  Globe,
  MessageSquare,
} from 'lucide-react';

import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { toast } from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { DateRange } from '@/types/index'; // Make sure to import this


export function ReviewsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProperty, setSelectedProperty] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState<string[]>([]);
  const [ratingRange, setRatingRange] = useState<[number, number]>([1, 5]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(); 
  const [showFilters, setShowFilters] = useState(false);
  const queryClient = useQueryClient();

  const { data: performanceData } = useQuery({
    queryKey: ['dashboard', 'performance'],
    queryFn: () => api.dashboard.performance({ timeframe: 'all' }),
  });

  // QUICK FIX: Extract the actual array from the API response
  const { data: reviewsResponse, isLoading } = useQuery({
    queryKey: ['reviews', 'all', {
      searchQuery,
      selectedProperty,
      statusFilter,
      channelFilter,
      ratingRange,
      dateRange,
    }],
    queryFn: () => api.reviews.getAll({
      listingId: selectedProperty !== 'all' ? selectedProperty : undefined,
      isApproved: statusFilter === 'all' ? undefined : statusFilter === 'approved',
      channel: channelFilter.length > 0 ? channelFilter.join(',') : undefined,
      minRating: ratingRange[0],
      maxRating: ratingRange[1],
      startDate: dateRange?.from?.toISOString(),
      endDate: dateRange?.to?.toISOString(),
      limit: 20,
      page: 1,
    }),
    // Transform the response to ensure we always get an array
    select: (data: any) => {
      // Handle both possible response formats
      if (data?.data?.data) {
        // Response is ApiResponse<ReviewsResponse>
        return data.data.data || [];
      } else if (data?.data) {
        // Response is ReviewsResponse directly
        return data.data || [];
      }
      return [];
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      api.reviews.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review updated successfully');
    },
    onError: () => {
      toast.error('Failed to update review');
    },
  });

  const handleApprove = (reviewId: string) => {
    updateMutation.mutate({
      id: reviewId,
      data: { isApproved: true, isPublic: true }
    });
  };

  const handleReject = (reviewId: string) => {
    updateMutation.mutate({
      id: reviewId,
      data: { isApproved: false, isPublic: false }
    });
  };

  const handleTogglePublic = (review: any) => {
    updateMutation.mutate({
      id: review._id,
      data: { isPublic: !review.isPublic }
    });
  };

  const channels = [
    { id: 'hostaway', label: 'Hostaway', color: 'bg-blue-100 text-blue-800' },
    { id: 'google', label: 'Google', color: 'bg-green-100 text-green-800' },
    { id: 'airbnb', label: 'Airbnb', color: 'bg-pink-100 text-pink-800' },
    { id: 'booking', label: 'Booking.com', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'direct', label: 'Direct', color: 'bg-gray-100 text-gray-800' },
  ];

  // QUICK FIX: reviewsResponse is now guaranteed to be an array from the select function above
  const reviews = reviewsResponse || [];

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Reviews Management</h2>
          <p className="text-muted-foreground">
            Manage, filter, and approve guest reviews
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => api.reviews.sync()}>
            Sync Reviews
          </Button>
          <Button>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Filters</CardTitle>
              <CardDescription>
                Filter reviews by multiple criteria
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Property</Label>
              <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                <SelectTrigger>
                  <SelectValue placeholder="All Properties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Properties</SelectItem>
                  {performanceData?.data?.properties?.map((property: any) => (
                    <SelectItem key={property.listingId} value={property.listingId}>
                      {property.listingName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex items-center gap-2">
                <Select
                  value={ratingRange[0].toString()}
                  onValueChange={(value) => setRatingRange([parseInt(value), ratingRange[1]])}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} ★
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-muted-foreground">to</span>
                <Select
                  value={ratingRange[1].toString()}
                  onValueChange={(value) => setRatingRange([ratingRange[0], parseInt(value)])}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} ★
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search reviews..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {showFilters && (
            <>
              <Separator className="my-4" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Channels</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-between">
                        {channelFilter.length === 0 
                          ? 'All Channels' 
                          : `${channelFilter.length} selected`}
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64">
                      <div className="space-y-2">
                        {channels.map((channel) => (
                          <div key={channel.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`channel-${channel.id}`}
                              checked={channelFilter.includes(channel.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setChannelFilter([...channelFilter, channel.id]);
                                } else {
                                  setChannelFilter(
                                    channelFilter.filter((c) => c !== channel.id)
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`channel-${channel.id}`}
                              className="text-sm font-normal cursor-pointer"
                            >
                              {channel.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Date Range</Label>
                  {/* QUICK FIX: Change onChange to onValueChange */}
                  <DateRangePicker
                    value={dateRange}
                    onValueChange={setDateRange}
                    className="w-full"
                  />
                </div>

                <div className="flex items-end gap-2">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      setSelectedProperty('all');
                      setStatusFilter('all');
                      setChannelFilter([]);
                      setRatingRange([1, 5]);
                      setDateRange(undefined);
                      setSearchQuery('');
                    }}
                  >
                    Clear All
                  </Button>
                  <Button 
                    className="w-full"
                    onClick={() => setShowFilters(false)}
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <CardTitle>Reviews</CardTitle>
          <CardDescription>
            {reviews.length} reviews found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Reviews Found</h3>
              <p className="text-gray-600">No reviews match your current filters.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review: any) => (
                <div key={review._id} className="border rounded-lg p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-500 fill-current mr-1" />
                          <span className="font-medium">{review.rating || 'N/A'}</span>
                        </div>
                        <Badge className={cn(
                          "text-xs",
                          review.channel === 'google' ? "bg-green-100 text-green-800" :
                          review.channel === 'hostaway' ? "bg-blue-100 text-blue-800" :
                          "bg-gray-100 text-gray-800"
                        )}>
                          {review.channel === 'google' && <Globe className="mr-1 h-3 w-3" />}
                          {review.channel}
                        </Badge>
                        <Badge variant={review.isApproved ? "success" : "destructive"} className="text-xs">
                          {review.isApproved ? 'Approved' : 'Pending'}
                        </Badge>
                        {review.isPublic && (
                          <Badge variant="outline" className="text-xs">
                            Public
                          </Badge>
                        )}
                      </div>
                      
                      <div className="mb-3">
                        <div className="font-medium">{review.guestName}</div>
                        <div className="text-sm text-muted-foreground">
                          {review.listingName} • {format(new Date(review.submittedAt), 'MMM dd, yyyy')}
                        </div>
                      </div>

                      <p className="text-gray-700 mb-3 line-clamp-2">{review.publicReview}</p>

                      {review.reviewCategory && review.reviewCategory.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {review.reviewCategory.map((cat: any, idx: number) => (
                            <div key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                              {cat.category}: {cat.rating}/10
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="ml-4 flex flex-col gap-2">
                      {!review.isApproved ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-2"
                          onClick={() => handleApprove(review._id)}
                          disabled={updateMutation.isPending}
                        >
                          <CheckCircle className="h-4 w-4" />
                          Approve
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-2"
                          onClick={() => handleReject(review._id)}
                          disabled={updateMutation.isPending}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => handleTogglePublic(review)}
                        disabled={updateMutation.isPending}
                      >
                        {review.isPublic ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                        {review.isPublic ? 'Hide' : 'Show'}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}