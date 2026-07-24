import { memo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAppSelector } from '../../app/hooks';
import { selectPlatformChartData } from '../../features/analytics/analyticsSlice';
import { PLATFORM_RULES } from '../../utils/platformRules';

function PlatformBreakdownChart() {
  const data = useAppSelector(selectPlatformChartData);
  const hasData = data.some((d) => d.value > 0);

  if (!hasData) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-gray-400">
        No posts yet — create one to see the platform breakdown.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={95}
          paddingAngle={2}
        >
          {data.map((entry) => (
            <Cell key={entry.key} fill={PLATFORM_RULES[entry.key]?.hex || '#94a3b8'} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => [`${value} post${value === 1 ? '' : 's'}`, '']} />
        <Legend verticalAlign="bottom" height={36} iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default memo(PlatformBreakdownChart);
