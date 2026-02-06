import React from 'react';

interface DepartmentMetricCardProps {
  name: string;
  completionRate: number;
  onTimeDelivery: number;
  color?: string;
}

export default function DepartmentMetricCard({
  name,
  completionRate,
  onTimeDelivery,
  color = "border-gray-300"
}: DepartmentMetricCardProps) {
  const getColorClass = (value: number) => {
    if (value >= 90) return "text-green-600";
    if (value >= 70) return "text-blue-600";
    if (value >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className={`border-l-4 ${color} bg-white p-4 rounded-r-lg shadow-sm`}>
      <h3 className="font-medium text-gray-900 mb-4">{name}</h3>
      
      <div className="space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-gray-600">Completion Rate</span>
            <span className={`font-medium ${getColorClass(completionRate)}`}>
              {completionRate}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${getColorClass(completionRate).replace('text', 'bg')}`}
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-gray-600">On-time Delivery</span>
            <span className={`font-medium ${getColorClass(onTimeDelivery)}`}>
              {onTimeDelivery}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${getColorClass(onTimeDelivery).replace('text', 'bg')}`}
              style={{ width: `${onTimeDelivery}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

