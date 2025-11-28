import React, { useMemo } from 'react';
import { LEAVE_TYPES } from '../utils/leaveConfig';

const INTENSITY_CLASSES = [
  'bg-gray-100 border-gray-200',
  'bg-green-100 border-green-200',
  'bg-green-300 border-green-300',
  'bg-green-500 border-green-500',
  'bg-green-700 border-green-700',
];

const formatDateLabel = (date) =>
  date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

const aggregateLogsByDate = (leaveLogs = []) => {
  const map = new Map();
  leaveLogs.forEach((log) => {
    const rawDate = log.date || log.timestamp;
    if (!rawDate) return;
    const dateKey = rawDate.split('T')[0];
    const duration = log.duration || 1;
    const type = log.type || 'casual';
    const entry = map.get(dateKey) || { total: 0, types: {}, logs: [] };
    entry.total += duration;
    entry.types[type] = (entry.types[type] || 0) + duration;
    entry.logs.push(log);
    map.set(dateKey, entry);
  });
  return map;
};

const getIntensityLevel = (total) => {
  if (!total) return 0;
  if (total === 1) return 1;
  if (total === 2) return 2;
  if (total <= 4) return 3;
  return 4;
};

export const LeaveHeatmap = ({ leaveLogs = [], weeksToShow = 12 }) => {
  const aggregated = useMemo(() => aggregateLogsByDate(leaveLogs), [leaveLogs]);

  const weeks = useMemo(() => {
    const endDate = new Date();
    endDate.setHours(0, 0, 0, 0);
    const totalDays = weeksToShow * 7;
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - (totalDays - 1));

    const days = [];
    for (let i = 0; i < totalDays; i += 1) {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      const key = day.toISOString().split('T')[0];
      const aggregatedEntry = aggregated.get(key);
      days.push({
        key,
        date: day,
        total: aggregatedEntry?.total || 0,
        types: aggregatedEntry?.types || {},
      });
    }

    const chunked = [];
    for (let i = 0; i < days.length; i += 7) {
      chunked.push(days.slice(i, i + 7));
    }
    return chunked;
  }, [aggregated, weeksToShow]);

  return (
    <div className="space-y-4">
      <div className="flex gap-1 text-xs text-gray-400">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <span key={day} className="flex-1 text-center uppercase tracking-wide">
            {day}
          </span>
        ))}
      </div>
      <div className="flex gap-1 overflow-x-auto pb-2">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-1">
            {week.map((day) => {
              const level = getIntensityLevel(day.total);
              const tooltipLines = day.total
                ? LEAVE_TYPES.filter((type) => day.types[type])
                    .map((type) => `${day.types[type]} ${type}`)
                    .join(' • ')
                : 'No leave recorded';
              return (
                <div key={day.key} className="group relative">
                  <div
                    className={`w-4 h-4 rounded-sm border ${INTENSITY_CLASSES[level]}`}
                    title={`${day.total || 0} leave(s) on ${formatDateLabel(day.date)}`}
                  />
                  <div className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 hidden group-hover:flex flex-col rounded-md bg-gray-900 text-white text-xs px-3 py-2 shadow-lg whitespace-nowrap z-20">
                    <span className="font-semibold">{formatDateLabel(day.date)}</span>
                    <span className="text-gray-300">{tooltipLines}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span>Less</span>
        <div className="flex items-center gap-1">
          {INTENSITY_CLASSES.map((cls, index) => (
            <div key={cls} className={`w-4 h-4 rounded-sm border ${cls}`} title={`Level ${index}`} />
          ))}
        </div>
        <span>More</span>
      </div>
    </div>
  );
};

export default LeaveHeatmap;


