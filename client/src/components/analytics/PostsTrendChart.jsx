import { memo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { useAppSelector } from '../../app/hooks';
import { selectPostsOverTimeChartData } from '../../features/analytics/analyticsSlice';

function PostsTrendChart() {
  const data = useAppSelector(selectPostsOverTimeChartData);

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-gray-400">
        No posts created in the last 30 days yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="postsTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e43f5" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#1e43f5" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis
          dataKey="date"
          tickFormatter={(d) => format(parseISO(d), 'MMM d')}
          tick={{ fontSize: 12, fill: '#9ca3af' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
        <Tooltip
          labelFormatter={(d) => format(parseISO(d), 'PPP')}
          formatter={(value) => [`${value} post${value === 1 ? '' : 's'}`, 'Created']}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#1e43f5"
          strokeWidth={2}
          fill="url(#postsTrendFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default memo(PostsTrendChart);
