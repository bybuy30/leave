import React, { useState, useEffect } from 'react';

export const DateTimeBar = () => {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="w-full bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white py-8 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          {/* Date */}
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Today</p>
            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {formatDate(dateTime)}
            </p>
          </div>
          
          {/* Divider - Hidden on mobile */}
          <div className="hidden sm:block w-px h-16 bg-gray-700"></div>
          
          {/* Time */}
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Current Time</p>
            <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums">
              {formatTime(dateTime)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DateTimeBar;
