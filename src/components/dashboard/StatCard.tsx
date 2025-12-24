// src/components/dashboard/StatCard.tsx - New file
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  subtitle?: string;
  loading?: boolean;
  isMobile?: boolean;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  loading,
  isMobile,
  className,
}: StatCardProps) {
  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4 sm:p-6">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-10 w-24 mb-2" />
          <Skeleton className="h-4 w-20" />
        </CardContent>
      </Card>
    );
  }

  const trendColor = trend
    ? trend > 0
      ? 'text-green-600 dark:text-green-400'
      : 'text-red-600 dark:text-red-400'
    : 'text-muted-foreground';

  const trendIcon = trend
    ? trend > 0
      ? '↗'
      : '↘'
    : null;

  return (
    <Card className={cn('hover:shadow-md transition-shadow', className)}>
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
        </div>
        
        <div className="flex items-baseline gap-2">
          <h3 className={cn(
            "font-bold",
            isMobile ? "text-2xl" : "text-3xl"
          )}>
            {value}
          </h3>
          {subtitle && (
            <span className="text-sm text-muted-foreground">{subtitle}</span>
          )}
        </div>

        {(trend !== undefined) && (
          <div className="flex items-center gap-1 mt-3">
            <span className={cn("text-sm font-medium", trendColor)}>
              {trendIcon} {Math.abs(trend)}%
            </span>
            <span className="text-xs text-muted-foreground">
              from last period
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}