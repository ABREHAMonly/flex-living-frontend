// src/components/reviews/ReviewCard.tsx - Updated
import { Star, Calendar, ThumbsUp, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Review } from '@/types';
import { cn, formatDate } from '@/lib/utils';
import { useState } from 'react';

interface ReviewCardProps {
  review: Review;
  className?: string;
  isMobile?: boolean;
}

export function ReviewCard({ review, className, isMobile }: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getSentimentColor = (score?: number) => {
    if (!score) return 'text-muted-foreground';
    if (score > 0.3) return 'text-green-600 dark:text-green-400';
    if (score < -0.3) return 'text-red-600 dark:text-red-400';
    return 'text-yellow-600 dark:text-yellow-400';
  };

  const getSentimentIcon = (score?: number) => {
    if (!score) return null;
    if (score > 0.3) return '😊';
    if (score < -0.3) return '😞';
    return '😐';
  };

  // Mobile View
  if (isMobile) {
    return (
      <Card className={cn('hover:shadow-md transition-shadow duration-300', className)}>
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">
                  {review.guestName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium text-sm">{review.guestName}</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {formatDate(review.submittedAt, 'MMM dd')}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'h-3 w-3',
                    review.rating && i < Math.floor(review.rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'fill-muted text-muted'
                  )}
                />
              ))}
            </div>
          </div>

          {/* Review Text */}
          <p className={cn(
            "text-gray-700 dark:text-gray-300 mb-3 leading-relaxed",
            expanded ? "" : "line-clamp-2"
          )}>
            {review.publicReview}
          </p>

          {/* Expand/Collapse Button */}
          {review.publicReview.length > 100 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs p-0 h-auto font-normal"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? (
                <>
                  Show less <ChevronUp className="ml-1 h-3 w-3" />
                </>
              ) : (
                <>
                  Read more <ChevronDown className="ml-1 h-3 w-3" />
                </>
              )}
            </Button>
          )}

          {/* Categories - Collapsed view */}
          {review.reviewCategory?.length > 0 && expanded && (
            <div className="mt-3 pt-3 border-t">
              <div className="text-xs font-medium text-muted-foreground mb-2">
                Category Ratings
              </div>
              <div className="flex flex-wrap gap-1">
                {review.reviewCategory.map((category) => (
                  <Badge
                    key={category.category}
                    variant="secondary"
                    className="text-xs"
                  >
                    <span className="capitalize">
                      {category.category.replace('_', ' ').substring(0, 10)}
                    </span>
                    <span className="font-semibold ml-1">{category.rating}/10</span>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t mt-3">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="p-0 h-auto text-xs text-muted-foreground hover:text-primary"
              >
                <ThumbsUp className="h-3 w-3 mr-1" />
                Helpful
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="p-0 h-auto text-xs text-muted-foreground hover:text-primary"
              >
                <MessageCircle className="h-3 w-3 mr-1" />
                Reply
              </Button>
            </div>
            
            <Badge variant="outline" className="text-xs">
              {review.channel}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Desktop View
  return (
    <Card className={cn('hover:shadow-lg transition-shadow duration-300', className)}>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>
                {review.guestName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold">{review.guestName}</div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {formatDate(review.submittedAt)}
                <Badge variant="outline" className="text-xs">
                  {review.channel}
                </Badge>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-4 w-4',
                      review.rating && i < Math.floor(review.rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'fill-muted text-muted'
                    )}
                  />
                ))}
                {review.rating && (
                  <span className="ml-2 font-bold">{review.rating.toFixed(1)}</span>
                )}
              </div>
              {review.sentimentScore !== undefined && (
                <div className={cn(
                  'text-xs mt-1 flex items-center gap-1',
                  getSentimentColor(review.sentimentScore)
                )}>
                  {getSentimentIcon(review.sentimentScore)}
                  <span>
                    {review.sentimentScore > 0.3 ? 'Positive' :
                     review.sentimentScore < -0.3 ? 'Needs attention' : 'Neutral'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Review Text */}
        <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
          {review.publicReview}
        </p>

        {/* Categories */}
        {review.reviewCategory?.length > 0 && (
          <div className="mb-4">
            <div className="text-sm font-medium text-muted-foreground mb-2">
              Category Ratings
            </div>
            <div className="flex flex-wrap gap-2">
              {review.reviewCategory.map((category) => (
                <div
                  key={category.category}
                  className="flex items-center gap-2 px-3 py-1 bg-gray-50 dark:bg-gray-800 rounded-full text-sm"
                >
                  <span className="capitalize">
                    {category.category.replace('_', ' ')}
                  </span>
                  <span className="font-semibold">{category.rating}/10</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-sm text-muted-foreground hover:text-primary"
            >
              <ThumbsUp className="h-4 w-4 mr-2" />
              Helpful
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-sm text-muted-foreground hover:text-primary"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Reply
            </Button>
          </div>
          
          {review.managerNotes && (
            <div className="text-sm">
              <div className="font-medium text-primary">Manager Response:</div>
              <p className="text-muted-foreground italic">
                "{review.managerNotes}"
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}