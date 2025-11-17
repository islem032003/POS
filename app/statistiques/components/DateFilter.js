'use client';

import { useState, useEffect } from 'react';

export default function DateFilter({ onDateChange }) {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    onDateChange(dateRange);
  }, [dateRange, onDateChange]);

  return (
    <div className="flex gap-4 mb-8">
      <div>
        <label className="block text-sm font-medium mb-1">Date de début</label>
        <input
          type="date"
          value={dateRange.start}
          onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
          className="p-2 border rounded"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Date de fin</label>
        <input
          type="date"
          value={dateRange.end}
          onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
          className="p-2 border rounded"
        />
      </div>
    </div>
  );
}