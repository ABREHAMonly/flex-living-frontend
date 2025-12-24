// src/pages/PublicPropertyPage.tsx 
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Star, 
  MapPin, 
  Calendar, 
  User, 
  Home, 
  ChevronLeft,
  Share2,
  Heart,
  CheckCircle,
  Globe,
  Quote
} from 'lucide-react';
import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Review } from '@/types/index';

export function PublicPropertyPage() {
  const { id } = useParams<{ id: string }>();
  const [propertyDetails, setPropertyDetails] = useState<any>(null);
  
  // Fetch public reviews for this property
  const { 
    data: reviewsResponse, 
    isLoading: reviewsLoading,
    error: reviewsError 
  } = useQuery({
    queryKey: ['public-reviews', id],
    queryFn: () => api.reviews.getPublic(id!),
    enabled: !!id,
  });

  // Fetch property performance for stats
  const { data: performanceResponse } = useQuery({
    queryKey: ['property-performance', id],
    queryFn: () => api.dashboard.performance({ listingIds: id, timeframe: 'all' }),
    enabled: !!id,
  });

  useEffect(() => {
    if (performanceResponse?.data?.properties?.[0]) {
      setPropertyDetails(performanceResponse.data.properties[0]);
    }
  }, [performanceResponse]);

  const reviews = reviewsResponse?.data || [];
  const property = propertyDetails || performanceResponse?.data?.properties?.[0];
  
  const averageRating = reviews.length > 0
    ? reviews.reduce((acc: number, review: Review) => acc + (review.rating || 0), 0) / reviews.length
    : property?.averageRating || 0;

  const ratingBreakdown: { [key: number]: number } = {
  5: reviews.filter((r: Review) => r.rating === 5).length,
  4: reviews.filter((r: Review) => r.rating === 4).length,
  3: reviews.filter((r: Review) => r.rating === 3).length,
  2: reviews.filter((r: Review) => r.rating === 2).length,
  1: reviews.filter((r: Review) => r.rating === 1).length,
};

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/';
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${property?.listingName || property?.name} - Guest Reviews`,
          text: `Check out guest reviews for ${property?.listingName || property?.name}`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    } catch (err) {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (reviewsError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <Home className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Property Not Found</h1>
            <p className="text-gray-600 mb-6">
              The property you're looking for doesn't exist or has no reviews yet.
            </p>
            <Button onClick={handleBack}>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={handleBack} className="flex items-center gap-2">
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Properties</span>
            </Button>
            
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Heart className="mr-2 h-4 w-4" />
                Save
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Property Hero Section */}
      <div className="container mx-auto px-4 py-8">
        {!property && reviewsLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-6 w-32" />
          </div>
        ) : property ? (
          <div className="mb-12">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  {property.listingName || property.name}
                </h1>
                <div className="flex items-center gap-2 text-gray-600 mb-4">
                  <MapPin className="h-4 w-4" />
                  <span>{property.address || 'Address not specified'}</span>
                </div>
                
                <div className="flex items-center gap-6 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'h-5 w-5',
                            i < Math.floor(averageRating)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'fill-gray-200 text-gray-200'
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-lg font-bold">{averageRating.toFixed(1)}</span>
                  </div>
                  <div className="text-gray-600">
                    <span className="font-semibold">{reviews.length}</span> guest reviews
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="text-2xl font-bold text-green-600">
                      {ratingBreakdown[5] + ratingBreakdown[4]}
                    </div>
                    <div className="text-sm text-gray-600">Positive Reviews</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.round((averageRating / 5) * 100)}%
                    </div>
                    <div className="text-sm text-gray-600">Satisfaction Rate</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="text-2xl font-bold text-purple-600">
                      {property.categoryAverages?.length || 0}
                    </div>
                    <div className="text-sm text-gray-600">Categories Rated</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="text-2xl font-bold text-amber-600">
                      {reviews.filter((r: Review) => r.channel === 'google').length}
                    </div>
                    <div className="text-sm text-gray-600">Google Reviews</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="lg:w-80 space-y-4">
                <Card className="border-2 border-green-500">
                  <CardContent className="p-6">
                    <div className="text-center mb-4">
                      <div className="text-4xl font-bold text-green-600">{averageRating.toFixed(1)}</div>
                      <div className="flex justify-center items-center gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              'h-4 w-4',
                              i < Math.floor(averageRating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'fill-gray-200 text-gray-200'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                    <Button className="w-full" size="lg">
                      Book Now
                    </Button>
                    <p className="text-xs text-center text-gray-500 mt-3">
                      All reviews are verified by Flex Living
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <Home className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
            <p className="text-gray-600">This property doesn't exist or has been removed.</p>
          </div>
        )}

        <Separator className="my-8" />

        {/* Reviews Section */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Guest Reviews</h2>
              <p className="text-gray-600">
                Verified reviews from guests who stayed at this property
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-sm">
                <CheckCircle className="mr-1 h-3 w-3" />
                All Verified
              </Badge>
            </div>
          </div>

          {/* Rating Distribution */}
          {reviews.length > 0 && (
            <Card className="mb-8">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Rating Breakdown</h3>
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <div key={rating} className="flex items-center gap-3">
                      <div className="w-12 text-sm font-medium flex items-center gap-1">
                        <span>{rating}</span>
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-yellow-400 rounded-full"
                            style={{ 
                              width: `${(ratingBreakdown[rating] / reviews.length) * 100}%`  
                            }}
                          />
                        </div>
                      </div>
                      <div className="w-12 text-sm text-gray-600 text-right">
                        {ratingBreakdown[rating]}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="flex-1 space-y-3">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review: Review) => (
                <Card key={review._id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div className="flex items-start gap-3">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {review.guestName}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={cn(
                                    'h-4 w-4',
                                    i < Math.floor(review.rating || 0)
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'fill-gray-200 text-gray-200'
                                  )}
                                />
                              ))}
                            </div>
                            <span className="text-sm font-medium">
                              {review.rating?.toFixed(1) || 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          <Calendar className="mr-1 h-3 w-3" />
                          {new Date(review.submittedAt).toLocaleDateString()}
                        </Badge>
                        {review.channel === 'google' && (
                          <Badge variant="secondary" className="text-xs">
                            <Globe className="mr-1 h-3 w-3" />
                            Google
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Review Content */}
                    <div className="mb-4">
                      <Quote className="h-6 w-6 text-gray-300 mb-2" />
                      <p className="text-gray-700 leading-relaxed">
                        {review.publicReview}
                      </p>
                    </div>

                    {/* Review Categories */}
                    {review.reviewCategory && review.reviewCategory.length > 0 && (
                      <div className="pt-4 border-t">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {review.reviewCategory.map((category: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between text-sm">
                              <span className="text-gray-600 capitalize">
                                {category.category.replace('_', ' ')}
                              </span>
                              <div className="flex items-center gap-1">
                                <span className="font-medium">{category.rating}/10</span>
                                <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-green-500 rounded-full"
                                    style={{ width: `${category.rating * 10}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Verified Badge */}
                    <div className="pt-4 border-t flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>Verified Stay • Flex Living Guest</span>
                      </div>
                      <Button variant="ghost" size="sm">
                        Helpful
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Quote className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Reviews Yet</h3>
              <p className="text-gray-600 mb-6">
                This property doesn't have any approved reviews yet.
              </p>
            </div>
          )}

          {/* Review Guidelines */}
          <Card className="mt-8 bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <h3 className="font-semibold text-blue-900 mb-2">About These Reviews</h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>All reviews are from verified guests who stayed at this property</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Reviews are approved by property managers before publication</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>We never modify review content, only check for appropriateness</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Property responses are included when available</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 border-t bg-gray-900 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Home className="h-6 w-6" />
                <span className="text-xl font-bold">Flex Living</span>
              </div>
              <p className="text-gray-400 text-sm">
                Verified guest reviews and property management
              </p>
            </div>
            <div className="text-sm text-gray-400">
              © {new Date().getFullYear()} Flex Living. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}