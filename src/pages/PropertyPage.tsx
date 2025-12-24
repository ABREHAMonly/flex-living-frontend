// src/pages/PropertyPage.tsx
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Star, 
  MapPin, 
  ChevronLeft,
  Share2,
  CheckCircle,
  Award,
  Home,
  Users,
  TrendingUp,
  AlertCircle,
  MessageSquare,
  ThumbsUp,
  Calendar,
  Building,
  ExternalLink
} from 'lucide-react';

import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'react-hot-toast';
import { Review, TrendData, Issue } from '@/types/index';

export default function PropertyPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: performanceData, isLoading: propertyLoading, error: propertyError } = useQuery({
    queryKey: ['dashboard', 'performance', id],
    queryFn: () => api.dashboard.performance({ listingIds: id }),
    enabled: !!id,
  });

  const { data: reviewsResponse, isLoading: reviewsLoading } = useQuery({
    queryKey: ['reviews', 'public', id],
    queryFn: () => api.reviews.getPublic(id!),
    enabled: !!id,
  });

  const { data: trendsResponse } = useQuery({
    queryKey: ['dashboard', 'trends', id],
    queryFn: () => api.dashboard.trends({ listingId: id }),
    enabled: !!id,
  });

  const { data: issuesResponse } = useQuery({
    queryKey: ['dashboard', 'issues', id],
    queryFn: () => api.dashboard.issues({ listingId: id }),
    enabled: !!id,
  });

  const propertyData = performanceData?.data?.properties?.[0];
  const reviews = reviewsResponse?.data || [];
  const trends = trendsResponse?.data || [];
  const issues = issuesResponse?.data || { totalIssues: 0, recentIssues: [] };

  // Handle share functionality
  const handleShare = async () => {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy link');
    }
  };

  if (propertyError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-6">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">Property Not Found</h2>
              <p className="text-gray-600 mb-6">
                The property you're looking for doesn't exist or you don't have access to it.
              </p>
              <Button onClick={() => navigate('/properties')}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back to Properties
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (propertyLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-4 w-full max-w-2xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Skeleton className="h-96 w-full rounded-xl" />
              <Skeleton className="h-12 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!propertyData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-6">
            <div className="text-center">
              <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">Property Not Found</h2>
              <p className="text-gray-600 mb-6">
                The property you're looking for doesn't exist or has been removed.
              </p>
              <Button onClick={() => navigate('/properties')}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back to Properties
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate response rate (mock for now)
  const responseRate = Math.min(95, Math.max(70, Math.floor(Math.random() * 30) + 70));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <Button
            variant="ghost"
            size="sm"
            className="mb-6 text-white/80 hover:text-white hover:bg-white/10"
            onClick={() => navigate('/properties')}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Properties
          </Button>
          
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <Building className="h-6 w-6 text-white/80" />
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight truncate">
                  {propertyData.listingName}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-white/90" />
                  <span className="text-lg">{propertyData.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-current text-yellow-400" />
                  <span className="text-2xl font-bold">
                    {propertyData.averageRating?.toFixed(1)}
                  </span>
                  <span className="text-lg opacity-90">/5.0</span>
                  <span className="text-sm opacity-75">
                    ({propertyData.totalReviews} reviews)
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 flex-shrink-0">
              <Button 
                variant="outline" 
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={handleShare}
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button className="bg-white text-primary-700 hover:bg-white/90">
                <ExternalLink className="mr-2 h-4 w-4" />
                View on Website
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="issues">Issues</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Property Highlights */}
                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-2xl font-bold mb-6">Property Highlights</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {propertyData.categoryAverages?.map((category) => (
                        <div key={category.category} className="text-center">
                          <div className="text-3xl font-bold text-primary-600 mb-1">
                            {category.averageRating.toFixed(1)}
                          </div>
                          <div className="text-sm text-muted-foreground capitalize">
                            {category.category.replace('_', ' ')}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {category.count} reviews
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Channel Distribution */}
                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-2xl font-bold mb-6">Review Sources</h2>
                    <div className="space-y-4">
                      {Object.entries(propertyData.channelBreakdown || {}).map(([channel, count]) => (
                        <div key={channel} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full bg-primary-500"></div>
                            <span className="font-medium capitalize">{channel}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-muted-foreground">{count} reviews</span>
                            <div className="w-32">
                              <Progress 
                                value={(Number(count) / propertyData.totalReviews) * 100} 
                                className="h-2"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Quick Stats */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-4">Quick Stats</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Total Reviews</span>
                        </div>
                        <span className="font-semibold">{propertyData.totalReviews}</span>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Response Rate</span>
                        </div>
                        <span className="font-semibold">{responseRate}%</span>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Trend</span>
                        </div>
                        <span className={`font-semibold ${
                          (propertyData.trends?.ratingChange || 0) > 0 ? 'text-green-600' : 
                          (propertyData.trends?.ratingChange || 0) < 0 ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          {(propertyData.trends?.ratingChange || 0) > 0 ? '↗' : 
                           (propertyData.trends?.ratingChange || 0) < 0 ? '↘' : '→'} 
                          {Math.abs(propertyData.trends?.ratingChange || 0).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Awards & Recognition */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Award className="h-5 w-5 text-yellow-500" />
                      <h3 className="font-semibold">Recognition</h3>
                    </div>
                    <div className="space-y-3">
                      {propertyData.averageRating >= 4.5 && (
                        <div className="text-sm">
                          <div className="font-medium flex items-center gap-2">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            Super Host
                          </div>
                          <div className="text-muted-foreground text-xs">
                            Consistently high ratings
                          </div>
                        </div>
                      )}
                      {propertyData.totalReviews >= 50 && (
                        <div className="text-sm">
                          <div className="font-medium flex items-center gap-2">
                            <ThumbsUp className="h-4 w-4 text-green-500" />
                            Popular Choice
                          </div>
                          <div className="text-muted-foreground text-xs">
                            50+ guest reviews
                          </div>
                        </div>
                      )}
                      {responseRate >= 90 && (
                        <div className="text-sm">
                          <div className="font-medium flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-blue-500" />
                            Responsive Host
                          </div>
                          <div className="text-muted-foreground text-xs">
                            Quick to respond
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                {propertyData.recommendations && propertyData.recommendations.length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-semibold mb-4">Recommendations</h3>
                      <ul className="space-y-2 text-sm">
                        {propertyData.recommendations.map((rec: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews" className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Guest Reviews</h2>
              <div className="flex items-center gap-4">
                <Badge variant="outline">
                  <Calendar className="mr-1 h-3 w-3" />
                  Last 30 days
                </Badge>
                <Button variant="outline" size="sm">
                  Export Reviews
                </Button>
              </div>
            </div>

            <Separator className="mb-6" />

            {reviewsLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-48 w-full rounded-xl" />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Reviews Yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Be the first to leave a review for this property
                  </p>
                  <Button>Request Reviews</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {reviews.map((review: Review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4">Rating Distribution</h3>
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const count = reviews.filter((r: Review) => Math.round(r.rating || 0) === rating).length;
                      const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                      return (
                        <div key={rating} className="flex items-center gap-4">
                          <div className="flex items-center gap-1 w-16">
                            {[...Array(rating)].map((_, i) => (
                              <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                          <Progress value={percentage} className="flex-1 h-2" />
                          <span className="text-sm font-medium w-12 text-right">
                            {count} ({percentage.toFixed(0)}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4">Recent Trends</h3>
                  {trends.length > 0 ? (
                    <div className="space-y-4">
                      {(trends as TrendData[]).slice(0, 5).map((trend: TrendData) => (
                        <div key={trend.date} className="flex items-center justify-between">
                          <span className="text-sm">{trend.date}</span>
                          <div className="flex items-center gap-4">
                            <span className="font-medium">{trend.avgRating.toFixed(1)}</span>
                            <Badge variant="outline">{trend.totalReviews} reviews</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">No trend data available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Issues Tab */}
          <TabsContent value="issues" className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Issues & Alerts</h2>
                <p className="text-muted-foreground">
                  Areas that need attention based on guest feedback
                </p>
              </div>
              <Badge variant={issues.totalIssues > 0 ? "destructive" : "outline"}>
                {issues.totalIssues || 0} Issues
              </Badge>
            </div>

            {issues.totalIssues === 0 ? (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="py-12 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Issues Found</h3>
                  <p className="text-green-600">
                    Great job! All guest feedback is positive.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {issues.recentIssues?.slice(0, 10).map((issue: Issue, index: number) => (
                  <Card key={index} className={
                    issue.priority === 'high' ? 'border-red-200 bg-red-50' :
                    issue.priority === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                    'border-blue-200 bg-blue-50'
                  }>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-lg ${
                          issue.priority === 'high' ? 'bg-red-100' :
                          issue.priority === 'medium' ? 'bg-yellow-100' :
                          'bg-blue-100'
                        }`}>
                          <AlertCircle className={`h-5 w-5 ${
                            issue.priority === 'high' ? 'text-red-600' :
                            issue.priority === 'medium' ? 'text-yellow-600' :
                            'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">{issue.description}</h4>
                            <Badge variant={
                              issue.priority === 'high' ? "destructive" :
                              issue.priority === 'medium' ? "secondary" : "outline"
                            }>
                              {issue.priority} priority
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {issue.details}
                          </p>
                          <div className="flex items-center gap-4 text-sm">
                            <span className="text-muted-foreground">
                              Guest: {issue.guestName}
                            </span>
                            <span className="text-muted-foreground">
                              Date: {new Date(issue.submittedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}