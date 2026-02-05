import React from 'react';
import Image from 'next/image';

// Super simple test - no props, no conditions
export default function TestCalendar() {
  return (
    <div className="p-4 bg-yellow-100 border-2 border-red-500">
      <h3 className="text-red-600 font-bold mb-2">TEST CALENDAR - SHOULD BE VISIBLE</h3>
      
      {/* Test 1: Basic div */}
      <div className="bg-blue-500 p-2 text-white mb-2">
        Basic Div Test
      </div>
      
      {/* Test 2: With Image */}
      <div className="flex items-center gap-2 bg-green-100 p-2 mb-2">
        <div className="bg-red-500 w-8 h-8 flex items-center justify-center">
          <div className="text-white">ICON</div>
        </div>
        <span className="text-black">Calendar Test</span>
      </div>
      
      {/* Test 3: Try your actual Image */}
      <div className="flex items-center gap-2 bg-purple-100 p-2">
        <div className="bg-[#1D58D8] w-8 h-8 rounded-lg flex items-center justify-center">
          TEST IMAGE
        </div>
        <span className="text-black">With Placeholder</span>
      </div>
    </div>
  );
}