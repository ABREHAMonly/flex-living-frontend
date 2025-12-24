//src\pages\PropertiesPage.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { 
  Home, 
  Star, 
  MapPin, 
  Users, 
  TrendingUp,
  Filter,
  Search,
  ChevronRight,
  Building,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

import { api } from '@/api/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PropertyPerformance } from '@/types/index';

export function PropertiesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('rating-desc');

  const { data: performanceData, isLoading, error } = useQuery({
    queryKey: ['dashboard', 'performance'],
    queryFn: () => api.dashboard.performance({ timeframe: '30d' }),
  });

  const properties = performanceData?.data?.properties || [];

  // Filter and sort properties
  const filteredProperties = properties
    .filter((property: PropertyPerformance) => {
      const matchesSearch = 
        property.listingName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.address.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (filter === 'high') {
        return matchesSearch && property.averageRating >= 4.5;
      }
      if (filter === 'medium') {
        return matchesSearch && property.averageRating >= 4 && property.averageRating < 4.5;
      }
      if (filter === 'low') {
        return matchesSearch && property.averageRating < 4;
      }
      if (filter === 'issues') {
        return matchesSearch && property.issues.length > 0;
      }
      return matchesSearch;
    })
    .sort((a: PropertyPerformance, b: PropertyPerformance) => {
      switch (sortBy) {
        case 'rating-desc':
          return b.averageRating - a.averageRating;
        case 'rating-asc':
          return a.averageRating - b.averageRating;
        case 'reviews-desc':
          return b.totalReviews - a.totalReviews;
        case 'reviews-asc':
          return a.totalReviews - b.totalReviews;
        case 'issues-desc':
          return b.issues.length - a.issues.length;
        case 'issues-asc':
          return a.issues.length - b.issues.length;
        default:
          return b.averageRating - a.averageRating;
      }
    });

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 4) return 'text-yellow-600';
    if (rating >= 3) return 'text-orange-600';
    return 'text-red-600';
  };


  const getRatingBg = (rating: number) => {
    if (rating >= 4.5) return 'bg-green-100 dark:bg-green-900/30';
    if (rating >= 4) return 'bg-yellow-100 dark:bg-yellow-900/30';
    if (rating >= 3) return 'bg-orange-100 dark:bg-orange-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  const getStatusBadge = (property: PropertyPerformance) => {
    if (property.averageRating >= 4.5) {
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">
          <CheckCircle className="mr-1 h-3 w-3" />
          Excellent
        </Badge>
      );
    }
    if (property.issues.length > 0) {
      const highIssues = property.issues.filter(i => i.severity === 'high').length;
      if (highIssues > 0) {
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">
            <AlertCircle className="mr-1 h-3 w-3" />
            {highIssues} Critical Issue{highIssues !== 1 ? 's' : ''}
          </Badge>
        );
      }
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200">
          <AlertCircle className="mr-1 h-3 w-3" />
          Needs Attention
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200">
        <Clock className="mr-1 h-3 w-3" />
        Good
      </Badge>
    );
  };

  if (error) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-6 w-6 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-800">Error Loading Properties</h3>
                <p className="text-red-600">{(error as Error).message}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Properties</h2>
          <p className="text-muted-foreground">
            Manage and monitor all your properties
          </p>
        </div>
        <Button asChild>
          <Link to="/property/new">
            <Building className="mr-2 h-4 w-4" />
            Add Property
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Properties</p>
                <h3 className="text-2xl font-bold">{properties.length}</h3>
              </div>
              <Home className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Rating</p>
                <h3 className="text-2xl font-bold">
                  {properties.length > 0
                    ? (properties.reduce((sum: number, p: PropertyPerformance) => sum + p.averageRating, 0) / properties.length).toFixed(1)
                    : '0.0'
                  }
                </h3>
              </div>
              <Star className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Reviews</p>
                <h3 className="text-2xl font-bold">
                  {properties.reduce((sum: number, p: PropertyPerformance) => sum + p.totalReviews, 0)}
                </h3>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Issues</p>
                <h3 className="text-2xl font-bold">
                  {properties.reduce((sum: number, p: PropertyPerformance) => sum + p.issues.length, 0)}
                </h3>
              </div>
              <TrendingUp className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search properties by name or address..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Properties</SelectItem>
                  <SelectItem value="high">High Rating (≥4.5)</SelectItem>
                  <SelectItem value="medium">Medium (4-4.4)</SelectItem>
                  <SelectItem value="low">Needs Attention (&lt;4)</SelectItem>
                  <SelectItem value="issues">With Issues</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating-desc">Rating (High to Low)</SelectItem>
                  <SelectItem value="rating-asc">Rating (Low to High)</SelectItem>
                  <SelectItem value="reviews-desc">Reviews (Most)</SelectItem>
                  <SelectItem value="reviews-asc">Reviews (Fewest)</SelectItem>
                  <SelectItem value="issues-desc">Issues (Most)</SelectItem>
                  <SelectItem value="issues-asc">Issues (Fewest)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Properties Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      ) : filteredProperties.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Properties Found</h3>
            <p className="text-muted-foreground mb-6">
              {searchTerm ? 'Try a different search term' : 'No properties available'}
            </p>
            <Button asChild>
              <Link to="/property/new">Add Your First Property</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property: PropertyPerformance) => (
            <Link 
              key={property.listingId} 
              to={`/property/${property.listingId}`}
              className="group block"
            >
              <Card className="h-full transition-all duration-200 hover:shadow-lg hover:border-primary/50 hover:-translate-y-1 cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1 min-w-0">
                      <CardTitle className="line-clamp-1 group-hover:text-primary truncate">
                        {property.listingName}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 flex-shrink-0" />
                        <span className="line-clamp-1 truncate">
                          {property.address}
                        </span>
                      </CardDescription>
                    </div>
                    <Badge className={`${getRatingBg(property.averageRating)} ${getRatingColor(property.averageRating)} font-bold`}>
                      {property.averageRating.toFixed(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Status & Issues */}
                    <div className="flex items-center justify-between">
                      {getStatusBadge(property)}
                      {property.issues.length > 0 && (
                        <span className="text-sm text-red-600 font-medium">
                          {property.issues.length} issue{property.issues.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {/* Rating Progress */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Rating</span>
                        <span className="font-medium">{property.averageRating.toFixed(1)}/5</span>
                      </div>
                      <Progress 
                    value={property.averageRating * 20} 
                    className="h-2"
                    />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Reviews</p>
                        <p className="font-semibold">{property.totalReviews}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Channels</p>
                        <p className="font-semibold">
                          {Object.keys(property.channelBreakdown || {}).length}
                        </p>
                      </div>
                    </div>

                    {/* Top Categories */}
                    {property.categoryAverages && property.categoryAverages.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-muted-foreground">
                          Top Categories
                        </div>
                        {property.categoryAverages
                          .slice(0, 3)
                          .map((category) => (
                            <div key={category.category} className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground capitalize">
                                {category.category.replace('_', ' ')}
                              </span>
                              <span className="font-medium">
                                {category.averageRating.toFixed(1)}/10
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full mt-6 group-hover:bg-primary/10 group-hover:text-primary"
                  >
                    View Details
                    <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}