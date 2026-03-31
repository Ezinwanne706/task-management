import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  
  async rewrites() {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

    return [
      {
        // ADD THE SLASH HERE: /api/v1/:path*
        source: '/api/v1/:path*',
        // ADD THE SLASH HERE: /api/v1/:path*
        destination: `${BASE_URL}/api/v1/:path*`, 
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'redpay-merchant-documents.s3.eu-west-2.amazonaws.com',
      },
    ],
  },
};

export default nextConfig;

// // export default nextConfig;
// import type { NextConfig } from 'next';

// const nextConfig: NextConfig = {
//   /* config options here */
//   // Enable React strict mode for better development
//   reactStrictMode: true,
  
//   // Turbopack configuration for development
//   experimental: {
//     // You can add turbopack specific config if needed
//   },
  
//   // Images configuration if you're using next/image with external domains
//   images: {
//     domains: ['redpay-merchant-documents.s3.eu-west-2.amazonaws.com'],
//     // Uncomment if you need to add more domains
//     // remotePatterns: [
//     //   {
//     //     protocol: 'https',
//     //     hostname: '**',
//     //   },
//     // ],
//   },
// };

// export default nextConfig;