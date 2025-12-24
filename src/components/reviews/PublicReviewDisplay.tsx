// src/components/reviews/PublicReviewDisplay.tsx - For embedding in websites
import { useEffect, useState } from 'react';
import { Star, Quote, User, Calendar, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/api/client';
import { Skeleton } from '@/components/ui/skeleton';

interface PublicReviewDisplayProps {
  listingId: string;
  maxReviews?: number;
  showHeader?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
}

export function PublicReviewDisplay({
  listingId,
  maxReviews = 10,
  showHeader = true,
  theme = 'light',
  className
}: PublicReviewDisplayProps) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const response = await api.reviews.getPublic(listingId);
        setReviews(response.data || []);
      } catch (err) {
        console.error('Error fetching public reviews:', err);
        setError('Failed to load reviews');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [listingId]);

  const displayedReviews = reviews.slice(0, maxReviews);
  const averageRating = reviews.length > 0
    ? reviews.reduce((acc, review) => acc + (review.rating || 0), 0) / reviews.length
    : 0;

  if (loading) {
    return (
      <div className={cn("space-y-4", className)}>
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
    );
  }

  if (error) {
    return (
      <div className={cn("text-center p-8 border rounded-lg", className)}>
        <div className="text-gray-500">Unable to load reviews</div>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className={cn("text-center p-8 border rounded-lg", className)}>
        <Quote className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <div className="text-gray-500">No reviews yet</div>
      </div>
    );
  }

  return (
    <div className={cn(
      "space-y-6",
      theme === 'dark' && "text-white",
      className
    )}>
      {showHeader && (
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'h-6 w-6',
                    i < Math.floor(averageRating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : theme === 'dark' ? 'fill-gray-600 text-gray-600' : 'fill-gray-200 text-gray-200'
                  )}
                />
              ))}
            </div>
            <span className="text-2xl font-bold">
              {averageRating.toFixed(1)}
            </span>
          </div>
          <p className={cn(
            "text-lg",
            theme === 'dark' ? "text-gray-300" : "text-gray-600"
          )}>
            Based on {reviews.length} verified guest reviews
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayedReviews.map((review) => (
          <div
            key={review._id}
            className={cn(
              "border rounded-lg p-6 hover:shadow-lg transition-shadow",
              theme === 'dark' 
                ? "bg-gray-800 border-gray-700" 
                : "bg-white"
            )}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "h-12 w-12 rounded-full flex items-center justify-center",
                  theme === 'dark' 
                    ? "bg-gray-700" 
                    : "bg-gray-100"
                )}>
                  <User className={cn(
                    "h-6 w-6",
                    theme === 'dark' ? "text-gray-400" : "text-gray-600"
                  )} />
                </div>
                <div>
                  <h4 className="font-semibold">{review.guestName}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'h-4 w-4',
                            i < Math.floor(review.rating || 0)
                              ? 'fill-yellow-400 text-yellow-400'
                              : theme === 'dark' ? 'fill-gray-600 text-gray-600' : 'fill-gray-200 text-gray-200'
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">
                      {review.rating?.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
              <div className={cn(
                "text-sm",
                theme === 'dark' ? "text-gray-400" : "text-gray-500"
              )}>
                <Calendar className="inline h-4 w-4 mr-1" />
                {new Date(review.submittedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="mb-4">
              <Quote className={cn(
                "h-6 w-6 mb-2",
                theme === 'dark' ? "text-gray-600" : "text-gray-300"
              )} />
              <p className={cn(
                "leading-relaxed",
                theme === 'dark' ? "text-gray-300" : "text-gray-700"
              )}>
                {review.publicReview}
              </p>
            </div>

            {/* Review Categories */}
            {review.reviewCategory && review.reviewCategory.length > 0 && (
              <div className={cn(
                "pt-4 border-t",
                theme === 'dark' ? "border-gray-700" : "border-gray-200"
              )}>
                <div className="grid grid-cols-2 gap-2">
                  {review.reviewCategory.slice(0, 4).map((category: any, idx: number) => (
                    <div key={idx} className="text-sm">
                      <div className={cn(
                        "capitalize mb-1",
                        theme === 'dark' ? "text-gray-400" : "text-gray-600"
                      )}>
                        {category.category.replace('_', ' ')}
                      </div>
                      <div className="flex items-center gap-1">
                        <div className={cn(
                          "h-1 flex-1 rounded-full overflow-hidden",
                          theme === 'dark' ? "bg-gray-700" : "bg-gray-200"
                        )}>
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${category.rating * 10}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium w-6 text-right">
                          {category.rating}/10
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Verified Badge */}
            <div className={cn(
              "pt-4 border-t flex items-center gap-2 text-sm",
              theme === 'dark' 
                ? "border-gray-700 text-gray-400" 
                : "border-gray-200 text-gray-500"
            )}>
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Verified Stay • Flex Living Guest</span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Note */}
      <div className={cn(
        "text-center text-sm pt-4 border-t",
        theme === 'dark' 
          ? "border-gray-800 text-gray-400" 
          : "border-gray-200 text-gray-500"
      )}>
        <p>
          All reviews are from verified guests who stayed at this property through Flex Living.
          Reviews are approved by property managers before publication.
        </p>
      </div>
    </div>
  );
}