"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const completionData = [
  { name: "Before deadline", value: 15, color: "#16A343" },
  { name: "On deadline", value: 6, color: "#656A75" },
  { name: "After deadline", value: 3, color: "#DC2626" },
];

export const CompletionRateCard = () => {
  const total = completionData.reduce((sum, item) => sum + item.value, 0);
  const completed = completionData[0].value + completionData[1].value;
  const percentage = Math.round((completed / total) * 100);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);


  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <h3 className="text-[18px] font-medium text-[#3D3D3D]">
        Completion Rate
      </h3>
      <p className="text-[16px] font-semibold mt-1 text-brandBlue">
        {percentage}%
      </p>

      <div className="mt-2 flex items-center w-full">
        {/* Donut */}
        {/* <div className="w-32 h-32 shrink-0 mb-2"> */}
        <div className="w-32 h-32 min-w-[128px] min-h-[128px] shrink-0 mb-2">
           {mounted && (
          <ResponsiveContainer width="100%" height="100%" minHeight={128}>
            <PieChart>
              <Pie
                data={completionData}
                innerRadius={35}
                outerRadius={60}
                paddingAngle={3}
                dataKey="value"
              >
                {completionData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
            )}
        </div>
        

        {/* Legend + Values */}
        <div className="flex flex-1 items-start ml-6">
          {/* Legend labels (close to donut) */}
          <div className="space-y-2">
            {completionData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <span
                  className="w-4 h-1 rounded-md"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[#5D5D5D] text-[12px]">{item.name}</span>
              </div>
            ))}
          </div>

          {/* Push values to the right */}
          <div className="ml-auto relative">
            {/* Tasks label */}
            <p className="absolute -top-5 right-0 text-[12px] font-medium text-brandBlue">
              Tasks
            </p>

            <div className="space-y-2">
              {completionData.map((item) => (
                <div
                  key={item.name}
                  className="text-[13px] font-medium text-right text-[#5D5D5D]"
                >
                  {item.value}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


