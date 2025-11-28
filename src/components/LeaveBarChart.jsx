import React from 'react';

const LABELS = {
  sick: 'Sick',
  casual: 'Casual',
  public: 'Public Holidays',
};

const COLORS = {
  sick: 'bg-red-500',
  casual: 'bg-blue-500',
  public: 'bg-green-500',
};

export const LeaveBarChart = ({ data = {} }) => {
  const entries = Object.entries(data);
  const maxValue = Math.max(1, ...entries.map(([, value]) => value || 0));

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex items-end gap-6 h-48 min-w-[260px]">
        {entries.map(([type, value]) => {
          const percentage = (value || 0) / maxValue;
          return (
            <div key={type} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-sm font-semibold text-gray-900">{value || 0}d</span>
              <div className="relative h-full w-14 flex items-end">
                <div
                  className={`w-full rounded-t-xl ${COLORS[type] ?? 'bg-gray-400'} transition-all duration-300`}
                  style={{ height: `${percentage * 100}%` }}
                  aria-label={`${LABELS[type]} leave used: ${value || 0} days`}
                />
              </div>
              <span className="text-xs uppercase tracking-wide text-gray-500 text-center">
                {LABELS[type] || type}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeaveBarChart;


