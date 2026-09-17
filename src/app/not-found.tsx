'use client';

import Button from '@/components/common/Button';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 p-6 overflow-hidden relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#a90a0a] opacity-[0.03] rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] bg-[#a90a0a] opacity-[0.04] rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-2xl w-full flex flex-col items-center text-center space-y-8 z-10">
        {/* Animated Icon Container */}
        <div className="relative group perspective-1000">
          <div className="absolute inset-0 bg-red-100 dark:bg-red-500/15 opacity-50 blur-2xl rounded-full scale-125 transition-transform duration-700 group-hover:scale-150" />
          <div className="relative w-32 h-32 flex items-center justify-center bg-white rounded-3xl shadow-2xl border border-gray-200 transform transition-all duration-500 hover:rotate-3 hover:-translate-y-2">
            <svg
              className="w-16 h-16 text-[#a90a0a]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 drop-shadow-sm tracking-tighter mix-blend-multiply">
            404
          </h1>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
            Lost your way?
          </h2>
        </div>

        <p className="text-gray-600 text-lg md:text-xl max-w-md mx-auto leading-relaxed font-medium">
          The page you're searching for seems to have vanished. Let's get you back to familiar territory.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 pt-8">
          <Button
            variant="outline"
            size="lg"
            icon={ArrowLeft}
            iconPosition="left"
            onClick={() => router.back()}
            className="w-full sm:w-auto px-8"
          >
            Go Back
          </Button>
          <Button
            size="lg"
            icon={Home}
            iconPosition="left"
            onClick={() => router.push('/dashboard')}
            className="w-full sm:w-auto px-8 bg-gradient-to-r from-[#a90a0a] to-[#d61a1a] hover:from-[#8b0808] hover:to-[#b91515] shadow-lg shadow-[#a90a0a]/30 hover:shadow-[#a90a0a]/50"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}