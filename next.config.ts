import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  
  async rewrites() {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    // The server causing the CORS error
    const REPORTING_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

    return [
      {
        source: '/api/v1/:path*',
        destination: `${BASE_URL}/api/v1/:path*`, 
      },
      // ADD THIS RULE:
      {
        source: '/reporting-proxy/:path*',
        destination: `${REPORTING_URL}/:path*`,
      },
    ];
  },
  // ... rest of your config
};

export default nextConfig;