'use client';
import Image from "next/image";

interface ScoreboardProps {
  variant?: 'empty' | 'populated';
}

export default function Scoreboard({ variant = 'populated' }: ScoreboardProps) {
  /**
   * EMPTY STATE (UNCHANGED)
   */
  if (variant === 'empty') {
    return (
      <div className="p-8 h-[500px] mb-8 w-[360px]">
        <div className="h-full flex flex-col">
          {/* Title */}
          <div className="mb-6">
            <h2 className="text-2xl font-normal text-start">Scoreboard</h2>
          </div>

          {/* Empty content */}
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
            <h3 className="text-xl font-light text-gray-900 mb-3">
              No activity yet
            </h3>
          </div>
        </div>
      </div>
    );
  }

  /**
   * POPULATED STATE (FIGMA-ACCURATE)
   */
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 w-[360px]">
      {/* Header */}
      <h2 className="text-xl font-medium text-gray-900 mb-4">
        Scoreboard
      </h2>

      {/* Achievement Card */}
      <div className="bg-gradient-to-b from-blue-50 to-white rounded-2xl p-6 mb-6 text-center">
        {/* Trophy */}
         {/* Title */}
        <h3 className="text-blue-600 font-semibold text-lg mb-1">
          Consistency Champ
        </h3>

        {/* Subtitle */}
        <p className="text-sm text-gray-500 mb-6 leading-snug">
          Awarded for completing tasks on time
          <br />
          for X weeks straight.
        </p>

        <div className="flex justify-center mb-4">
          <img
            src="/Trophy Illustration.svg" // replace with actual Figma asset
            alt="Trophy"
            className="h-32 w-auto"
          />
        </div>

       

        {/* Stats */}
        <div className="flex justify-between px-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-lg font-semibold text-gray-900">
              🔥 04
            </div>
            <span className="text-xs text-gray-500">Weeks Streak</span>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-lg font-semibold text-gray-900">
              🎯 06
            </div>
            <span className="text-xs text-gray-500">Tasks Completed</span>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="space-y-5">
        {/* Completion Rate */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
              ⚡ Completion Rate
            </div>
            <span className="text-sm font-semibold text-green-600">
              87%
            </span>
          </div>

          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full w-[87%]" />
          </div>

          <p className="text-xs text-gray-400 mt-1">
            This week's progress
          </p>
        </div>

        {/* On-Time Rate */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
              🕒 On-Time Rate
            </div>
            <span className="text-sm font-semibold text-green-600">
              92%
            </span>
          </div>

          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full w-[92%]" />
          </div>

          <p className="text-xs text-gray-400 mt-1">
            Deadline discipline
          </p>
        </div>
      </div>
    </div>
  );
}
