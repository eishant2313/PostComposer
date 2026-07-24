import { memo } from 'react';

/**
 * Small metric card: icon, label, value, and an optional trend badge.
 * Used on the Dashboard now with placeholder data; reused with live data
 * in the Analytics stage.
 */
function StatCard({ label, value, icon: Icon, accent = 'brand', trend }) {
  const accentClasses = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-card p-5 flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
        {trend && (
          <p
            className={`mt-1 text-xs font-medium ${
              trend.startsWith('-') ? 'text-red-500' : 'text-emerald-600'
            }`}
          >
            {trend}
          </p>
        )}
      </div>
      {Icon && (
        <span className={`h-10 w-10 rounded-lg flex items-center justify-center ${accentClasses[accent]}`}>
          <Icon size={20} />
        </span>
      )}
    </div>
  );
}

export default memo(StatCard);
