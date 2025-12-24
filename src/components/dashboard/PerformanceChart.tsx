// src/components/dashboard/PerformanceChart.tsx - Updated
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartDataItem {
  listingName: string;
  averageRating: number;
  totalReviews: number;
}

interface PerformanceChartProps {
  data: ChartDataItem[];
}

export function PerformanceChart({ data }: PerformanceChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">No data available</p>
      </div>
    );
  }

  const chartData = data.map(item => ({
    name: item.listingName.length > 15 ? item.listingName.substring(0, 12) + '...' : item.listingName,
    rating: item.averageRating,
    reviews: item.totalReviews,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis 
          dataKey="name" 
          angle={-45}
          textAnchor="end"
          height={60}
          tick={{ fontSize: 12 }}
        />
        <YAxis yAxisId="left" />
        <YAxis yAxisId="right" orientation="right" />
        <Tooltip
          formatter={(value: number, name: string) => {
            if (name === 'rating') return [value.toFixed(2), 'Average Rating'];
            if (name === 'reviews') return [value, 'Total Reviews'];
            return [value, name];
          }}
          labelFormatter={(label) => `Property: ${label}`}
        />
        <Bar 
          yAxisId="left"
          dataKey="rating" 
          name="Average Rating" 
          fill="#3b82f6" 
          radius={[4, 4, 0, 0]}
        />
        <Bar 
          yAxisId="right"
          dataKey="reviews" 
          name="Total Reviews" 
          fill="#10b981" 
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}