// src/components/dashboard/ReviewsTable.tsx - Updated
import { useState } from 'react';
import {
  Star,
  ThumbsDown,
  MoreVertical,
  CheckCircle,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Review } from '@/types';
import { cn, formatDate } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { toast } from 'react-hot-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '../ui/skeleton';

interface ReviewsTableProps {
  reviews: Review[];
  loading?: boolean;
  isMobile?: boolean;
}

export function ReviewsTable({ reviews, loading, isMobile }: ReviewsTableProps) {
  const [selectedReviews, setSelectedReviews] = useState<string[]>([]);
  const [expandedReview, setExpandedReview] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const updateReviewMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      api.reviews.update(id, data),
    onSuccess: () => {
      toast.success('Review updated successfully');
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update review');
    },
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedReviews(reviews.map((review) => review._id));
    } else {
      setSelectedReviews([]);
    }
  };

  const handleSelectReview = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedReviews([...selectedReviews, id]);
    } else {
      setSelectedReviews(selectedReviews.filter(reviewId => reviewId !== id));
    }
  };

  const handleApproveSelected = () => {
    if (selectedReviews.length === 0) return;
    
    selectedReviews.forEach(id => {
      updateReviewMutation.mutate({
        id,
        data: { isApproved: true, isPublic: true }
      });
    });
    setSelectedReviews([]);
  };

  const getChannelColor = (channel: string) => {
    const colors: Record<string, string> = {
      hostaway: 'bg-blue-100 text-blue-800',
      google: 'bg-red-100 text-red-800',
      airbnb: 'bg-pink-100 text-pink-800',
      booking: 'bg-green-100 text-green-800',
      direct: 'bg-gray-100 text-gray-800',
    };
    return colors[channel] || 'bg-gray-100 text-gray-800';
  };

  const renderRating = (rating: number | null) => {
    if (!rating) return null;
    
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={cn(
              'h-3 w-3',
              i < Math.floor(rating) 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'fill-muted text-muted'
            )}
          />
        ))}
        <span className="ml-1 font-medium">{rating.toFixed(1)}</span>
      </div>
    );
  };

  const toggleReviewExpansion = (id: string) => {
    setExpandedReview(expandedReview === id ? null : id);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-muted-foreground">No reviews found</div>
      </div>
    );
  }

  // Mobile View
  if (isMobile) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={selectedReviews.length === reviews.length && reviews.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <span className="text-sm text-muted-foreground">
              {selectedReviews.length} selected
            </span>
          </div>
          {selectedReviews.length > 0 && (
            <Button 
              size="sm" 
              onClick={handleApproveSelected}
              disabled={updateReviewMutation.isPending}
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              {updateReviewMutation.isPending ? 'Updating...' : 'Approve'}
            </Button>
          )}
        </div>

        <div className="space-y-3">
          {reviews.map((review) => (
            <Card key={review._id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedReviews.includes(review._id)}
                      onCheckedChange={(checked) =>
                        handleSelectReview(review._id, checked as boolean)
                      }
                    />
                    <div>
                      <div className="font-medium text-sm">{review.guestName}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(review.submittedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {renderRating(review.rating)}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => toggleReviewExpansion(review._id)}
                    >
                      {expandedReview === review._id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Collapsed Content */}
                {expandedReview !== review._id && (
                  <>
                    <div className="mb-2">
                      <Badge 
                        variant="secondary" 
                        className={cn("text-xs", getChannelColor(review.channel))}
                      >
                        {review.channel}
                      </Badge>
                    </div>
                    <p className="text-sm line-clamp-2 mb-3">
                      {review.publicReview}
                    </p>
                  </>
                )}

                {/* Expanded Content */}
                {expandedReview === review._id && (
                  <div className="space-y-3 pt-3 border-t">
                    <div>
                      <div className="text-xs font-medium text-muted-foreground mb-1">
                        Property
                      </div>
                      <div className="text-sm">{review.listingName}</div>
                    </div>
                    
                    <div>
                      <div className="text-xs font-medium text-muted-foreground mb-1">
                        Review
                      </div>
                      <p className="text-sm">{review.publicReview}</p>
                    </div>

                    {review.reviewCategory?.length > 0 && (
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-1">
                          Categories
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {review.reviewCategory.map((category) => (
                            <Badge
                              key={category.category}
                              variant="outline"
                              className="text-xs"
                            >
                              {category.category.replace('_', ' ')}: {category.rating}/10
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3">
                      <div className="flex items-center gap-2">
                        <Badge variant={review.isApproved ? "success" : "outline"}>
                          {review.isApproved ? 'Approved' : 'Pending'}
                        </Badge>
                        {review.isPublic ? (
                          <Eye className="h-4 w-4 text-green-600" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            updateReviewMutation.mutate({
                              id: review._id,
                              data: { isApproved: true, isPublic: true }
                            })
                          }
                          disabled={updateReviewMutation.isPending}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            updateReviewMutation.mutate({
                              id: review._id,
                              data: { isApproved: false, isPublic: false }
                            })
                          }
                          disabled={updateReviewMutation.isPending}
                        >
                          <ThumbsDown className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Desktop View
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Checkbox
            checked={selectedReviews.length === reviews.length && reviews.length > 0}
            onCheckedChange={handleSelectAll}
          />
          <span className="text-sm text-muted-foreground">
            {selectedReviews.length} selected of {reviews.length}
          </span>
        </div>
        {selectedReviews.length > 0 && (
          <Button 
            size="sm" 
            onClick={handleApproveSelected}
            disabled={updateReviewMutation.isPending}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            {updateReviewMutation.isPending ? 'Updating...' : 'Approve Selected'}
          </Button>
        )}
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <span className="sr-only">Select</span>
              </TableHead>
              <TableHead>Guest</TableHead>
              <TableHead>Property</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.map((review) => (
              <TableRow key={review._id}>
                <TableCell>
                  <Checkbox
                    checked={selectedReviews.includes(review._id)}
                    onCheckedChange={(checked) =>
                      handleSelectReview(review._id, checked as boolean)
                    }
                  />
                </TableCell>
                <TableCell>
                  <div className="font-medium">{review.guestName}</div>
                </TableCell>
                <TableCell>
                  <div className="max-w-[200px] truncate">
                    {review.listingName}
                  </div>
                </TableCell>
                <TableCell>{renderRating(review.rating)}</TableCell>
                <TableCell>
                  <div className="max-w-[300px] truncate">
                    {review.publicReview}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-muted-foreground">
                    {formatDate(review.submittedAt)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className={getChannelColor(review.channel)}>
                    {review.channel}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {review.isApproved ? (
                      <Badge variant="outline" className="border-green-200 bg-green-50 text-green-700">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Approved
                      </Badge>
                    ) : (
                      <Badge variant="outline">Pending</Badge>
                    )}
                    {review.isPublic ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() =>
                          updateReviewMutation.mutate({
                            id: review._id,
                            data: { isApproved: true, isPublic: true }
                          })
                        }
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve & Publish
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          updateReviewMutation.mutate({
                            id: review._id,
                            data: { isApproved: false, isPublic: false }
                          })
                        }
                      >
                        <ThumbsDown className="mr-2 h-4 w-4" />
                        Reject
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}