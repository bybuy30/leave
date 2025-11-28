import React, { useState, useEffect } from 'react';
import { Search, Settings, Plus } from 'lucide-react';

export const Header = ({ onAddClick, onSearchChange }) => {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Company Name */}
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold text-gray-900">Leave Tracker</h1>
          </div>

          {/* Search Bar - Center */}
          <div className="flex-grow max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search employee name..."
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="input-field pl-10"
                aria-label="Search employees"
              />
            </div>
          </div>

          {/* Right Section - Settings + Leaves Tab */}
          <div className="flex items-center gap-3">
            <button
              className="btn-icon"
              aria-label="Settings"
              title="Settings (UI placeholder)"
            >
              <Settings className="w-5 h-5 text-gray-700" />
            </button>
            <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
              Leaves
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
