import { useEffect } from 'react';
import { LuFiles, LuCalendarCheck, LuSend, LuPencilLine } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchAnalyticsSummary,
  selectAnalyticsStatus,
  selectAnalyticsSummary,
  selectStatusCounts,
} from '../features/analytics/analyticsSlice';
import StatCard from '../components/common/StatCard';
import PlatformBreakdownChart from '../components/analytics/PlatformBreakdownChart';
import PostsTrendChart from '../components/analytics/PostsTrendChart';
import Spinner from '../components/ui/Spinner';

function AnalyticsPage() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAnalyticsStatus);
  const summary = useAppSelector(selectAnalyticsSummary);
  const statusCounts = useAppSelector(selectStatusCounts);

  useEffect(() => {
    dispatch(fetchAnalyticsSummary());
  }, [dispatch]);

  const isLoading = status === 'loading' && !summary;

  const stats = [
    { label: 'Drafts', value: statusCounts.draft, icon: LuFiles, accent: 'brand' },
    { label: 'Scheduled', value: statusCounts.scheduled, icon: LuCalendarCheck, accent: 'amber' },
    { label: 'Published', value: statusCounts.published, icon: LuSend, accent: 'green' },
    { label: 'Total posts', value: summary?.totalPosts ?? 0, icon: LuPencilLine, accent: 'purple' },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center py-16 text-brand-600">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Analytics</h2>
        <p className="mt-1 text-sm text-gray-500">
          Computed from posts you've created — no external platform data
          is connected in this build.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Posts by platform</h3>
          <PlatformBreakdownChart />
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Posts created (last 30 days)</h3>
          <PostsTrendChart />
        </div>
      </div>

      {summary?.upcomingScheduledCount > 0 && (
        <div className="mt-6 bg-brand-50 border border-brand-100 rounded-xl p-4 text-sm text-brand-700">
          <strong>{summary.upcomingScheduledCount}</strong> post
          {summary.upcomingScheduledCount === 1 ? '' : 's'} scheduled to go out in the next 7 days.
        </div>
      )}
    </div>
  );
}

export default AnalyticsPage;
