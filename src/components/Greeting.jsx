import React from 'react';

export const Greeting = ({ employeeName = 'Affan Works' }) => {
  return (
    <div className="relative px-6 py-8 z-10">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <p className="text-2xl font-medium text-gray-800" style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
            Hello and welcome,{' '}
            <span className="font-bold text-gray-900">{employeeName}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Greeting;
