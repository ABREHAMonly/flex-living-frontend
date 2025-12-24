// src/pages/Dashboard.tsx - UPDATED with better filtering
import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  TrendingUp, 
  Star, 
  CheckCircle, 
  AlertCircle, 
  Download,
  Filter,
  Calendar,
  Building,
  ChevronDown,
} from 'lucide-react';

import { api } from '@/api/client';
import { StatCard } from '@/components/dashboard/StatCard';
import { ReviewsTable } from '@/components/dashboard/ReviewsTable';
import { PerformanceChart } from '@/components/dashboard/PerformanceChart';
import { IssuesList } from '@/components/dashboard/IssuesList';
import { Button } from '@/components/ui/button';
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { subDays } from 'date-fns';
import type { DateRange } from '@/types/index';
import { useIsMobile } from '@/hooks/useIsMobile';

export default function Dashboard() {
  const [timeframe, setTimeframe] = useState('30d');
  const [selectedProperty, setSelectedProperty] = useState<string>('all');
  const [ratingRange, setRatingRange] = useState<[number, number]>([1, 5]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [showFilters, setShowFilters] = useState(false);
  
  const isMobile = useIsMobile();

  // Fetch quick stats
  const { data: statsResponse, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard', 'quick-stats', timeframe, selectedProperty],
    queryFn: () => api.dashboard.quickStats({ 
      timeframe,
      listingId: selectedProperty !== 'all' ? selectedProperty : undefined 
    }),
  });

  const stats = statsResponse?.data;

  // Fetch performance data
  const { data: performanceResponse } = useQuery({
    queryKey: ['dashboard', 'performance', timeframe, selectedProperty],
    queryFn: () => api.dashboard.performance({ 
      timeframe,
      listingIds: selectedProperty !== 'all' ? selectedProperty : undefined 
    }),
  });

  const performance = performanceResponse?.data;

  // Fetch issues
  const { data: issuesResponse } = useQuery({
    queryKey: ['dashboard', 'issues', selectedProperty],
    queryFn: () => api.dashboard.issues({
      listingId: selectedProperty !== 'all' ? selectedProperty : undefined
    }),
  });

  const issues = issuesResponse?.data;

  // Build query params for reviews
  const reviewQueryParams = useMemo(() => {
    const params: Record<string, any> = {
      limit: 10, 
      page: 1,
    };
    
    if (selectedProperty !== 'all') {
      params.listingId = selectedProperty;
    }
    
    if (dateRange?.from) {
      params.startDate = dateRange.from.toISOString();
    }
    
    if (dateRange?.to) {
      params.endDate = dateRange.to.toISOString();
    }
    
    if (ratingRange[0] > 1) {
      params.minRating = ratingRange[0];
    }
    
    if (ratingRange[1] < 5) {
      params.maxRating = ratingRange[1];
    }
    
    if (selectedChannels.length > 0) {
      params.channel = selectedChannels.join(',');
    }
    
    return params;
  }, [selectedProperty, dateRange, ratingRange, selectedChannels]);

  // Fetch recent reviews
  const { data: reviewsResponse, isLoading: reviewsLoading } = useQuery({
    queryKey: ['reviews', 'recent', reviewQueryParams],
    queryFn: () => api.reviews.getAll(reviewQueryParams),
  });

  const reviews = reviewsResponse?.data?.data || [];

  const channels = [
    { id: 'hostaway', label: 'Hostaway' },
    { id: 'google', label: 'Google' },
    { id: 'airbnb', label: 'Airbnb' },
    { id: 'booking', label: 'Booking.com' },
    { id: 'direct', label: 'Direct' },
  ];

  const clearFilters = () => {
    setRatingRange([1, 5]);
    setSelectedChannels([]);
    setDateRange({
      from: subDays(new Date(), 30),
      to: new Date(),
    });
  };

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!performance?.properties) return [];
    
    return performance.properties.map(property => ({
      listingName: property.listingName,
      averageRating: property.averageRating,
      totalReviews: property.totalReviews,
    }));
  }, [performance]);

  return (
    <div className="space-y-6 max-w-full">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight truncate">Dashboard Overview</h2>
          <p className="text-sm md:text-base text-muted-foreground mt-2">
            Real-time insights and performance metrics
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button 
            variant={showFilters ? "default" : "outline"} 
            size="sm" 
            className="gap-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4" />
            Filters {showFilters ? '▲' : '▼'}
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle>Advanced Filters</CardTitle>
            <CardDescription>
              Filter reviews by multiple criteria
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Rating Range */}
              <div className="space-y-2">
                <Label>Rating Range</Label>
                <div className="flex items-center gap-3">
                  <Select
                    value={ratingRange[0].toString()}
                    onValueChange={(value) => setRatingRange([parseInt(value), ratingRange[1]])}
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue placeholder="Min" />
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
                      <SelectValue placeholder="Max" />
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

              {/* Date Range */}
              <DateRangePicker
                value={dateRange}
                onValueChange={setDateRange}
                className="w-full"
              />

              {/* Channels Filter */}
              <div className="space-y-2">
                <Label>Channels</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-between">
                      {selectedChannels.length === 0 
                        ? 'All Channels' 
                        : `${selectedChannels.length} selected`}
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64">
                    <div className="space-y-2">
                      {channels.map((channel) => (
                        <div key={channel.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`channel-${channel.id}`}
                            checked={selectedChannels.includes(channel.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedChannels([...selectedChannels, channel.id]);
                              } else {
                                setSelectedChannels(
                                  selectedChannels.filter((c) => c !== channel.id)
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

              {/* Action Buttons */}
              <div className="flex items-end gap-2">
                <Button onClick={clearFilters} variant="outline" className="w-full">
                  Clear Filters
                </Button>
                <Button onClick={() => setShowFilters(false)} className="w-full">
                  Apply Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full sm:w-auto">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-full">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Select timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedProperty} onValueChange={setSelectedProperty}>
            <SelectTrigger className="w-full">
              <Building className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Select property" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              {performance?.properties?.map((property) => (
                <SelectItem key={property.listingId} value={property.listingId}>
                  {property.listingName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Reviews"
          value={stats?.totals?.reviews || 0}
          icon={Star}
          trend={12.5}
          loading={statsLoading}
          isMobile={isMobile}
        />
        <StatCard
          title="Avg. Rating"
          value={stats?.averages?.rating?.toFixed(1) || '0.0'}
          icon={TrendingUp}
          subtitle="/5.0"
          trend={2.3}
          loading={statsLoading}
          isMobile={isMobile}
        />
        <StatCard
          title="Approval Rate"
          value={`${stats?.averages?.approvalRate?.toFixed(1) || 0}%`}
          icon={CheckCircle}
          trend={5.2}
          loading={statsLoading}
          isMobile={isMobile}
        />
        <StatCard
          title="Issues Detected"
          value={stats?.health?.issues || 0}
          icon={AlertCircle}
          trend={-3.1}
          loading={statsLoading}
          isMobile={isMobile}
        />
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Property Performance</CardTitle>
            <CardDescription>
              Average ratings by property over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] min-h-[300px]">
              <PerformanceChart data={chartData} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Issues</CardTitle>
            <CardDescription>
              Most common issues requiring attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <IssuesList issues={issues?.recentIssues || []} maxItems={5} />
          </CardContent>
        </Card>
      </div>

      {/* Recent Reviews */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle>Recent Reviews</CardTitle>
              <CardDescription className="truncate">
                Latest guest reviews requiring attention
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" className="whitespace-nowrap">
              View All Reviews
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <ReviewsTable 
              reviews={reviews} 
              loading={reviewsLoading} 
              isMobile={isMobile}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}