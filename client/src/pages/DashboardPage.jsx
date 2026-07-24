import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LuFiles, LuCalendarCheck, LuSend, LuPencilLine } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { selectCurrentUser } from '../features/auth/authSlice';
import {
  fetchAnalyticsSummary,
  selectAnalyticsSummary,
  selectStatusCounts,
} from '../features/analytics/analyticsSlice';
import StatCard from '../components/common/StatCard';
import Button from '../components/ui/Button';

/**
 * Dashboard home. Stat cards now pull real numbers from the analytics
 * summary (Stage 8) rather than the placeholders shown in earlier stages.
 */
function DashboardPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const summary = useAppSelector(selectAnalyticsSummary);
  const statusCounts = useAppSelector(selectStatusCounts);

  const firstName = useMemo(() => user?.name?.split(' ')[0] || 'there', [user?.name]);

  useEffect(() => {
    dispatch(fetchAnalyticsSummary());
  }, [dispatch]);

  const stats = [
    { label: 'Drafts', value: statusCounts.draft, icon: LuFiles, accent: 'brand' },
    { label: 'Scheduled', value: statusCounts.scheduled, icon: LuCalendarCheck, accent: 'amber' },
    { label: 'Published', value: statusCounts.published, icon: LuSend, accent: 'green' },
    { label: 'Total posts', value: summary?.totalPosts ?? 0, icon: LuPencilLine, accent: 'purple' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Welcome back, {firstName} 👋</h2>
          <p className="mt-1 text-sm text-gray-500">
            Here&apos;s what&apos;s happening across your social channels.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/composer">
            <Button variant="primary">New post</Button>
          </Link>
          <Link to="/calendar">
            <Button variant="secondary">View calendar</Button>
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {summary?.upcomingScheduledCount > 0 && (
        <div className="mt-6 bg-brand-50 border border-brand-100 rounded-xl p-4 text-sm text-brand-700">
          <strong>{summary.upcomingScheduledCount}</strong> post
          {summary.upcomingScheduledCount === 1 ? '' : 's'} scheduled to go out in the next 7 days.{' '}
          <Link to="/calendar" className="font-medium underline">
            View calendar
          </Link>
        </div>
      )}

      <div className="mt-6 bg-white rounded-xl border border-gray-100 shadow-card p-6">
        <h3 className="text-sm font-semibold text-gray-900">Want the full picture?</h3>
        <p className="mt-1 text-sm text-gray-500">
          Head to{' '}
          <Link to="/analytics" className="text-brand-600 font-medium hover:underline">
            Analytics
          </Link>{' '}
          for a platform breakdown and a 30-day posting trend chart.
        </p>
      </div>
    </div>
  );
}

export default DashboardPage;
