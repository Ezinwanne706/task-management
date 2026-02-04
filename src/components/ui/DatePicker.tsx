// components/ui/DatePicker.tsx
'use client';

import { Calendar } from 'lucide-react';
import { useState } from 'react';

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
  minDate?: string;
}

export default function DatePicker({ 
  value, 
  onChange, 
  placeholder = 'Select date',
  minDate 
}: DatePickerProps) {
  const [showCalendar, setShowCalendar] = useState(false);

  const handleDateSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    setShowCalendar(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          type="date"
          value={value}
          onChange={handleDateSelect}
          min={minDate}
          className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none pr-10"
          placeholder={placeholder}
          onClick={() => setShowCalendar(!showCalendar)}
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          {/* <Calendar className="h-4 w-4 text-gray-400" /> */}
        </div>
      </div>
      
      {/* Calendar dropdown for better UX */}
      {showCalendar && (
        <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2">
          <input
            type="date"
            value={value}
            onChange={handleDateSelect}
            min={minDate}
            className="w-full border-0 focus:ring-0"
            autoFocus
          />
        </div>
      )}
    </div>
  );
}