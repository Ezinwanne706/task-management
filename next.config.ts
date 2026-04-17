import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  
  async rewrites() {
    return [
      {
        source: '/api/reporting/:path*',
        destination: 'https://protrack-reporting.staging.redpay.africa/api/v1/:path*',
      },
      {
        source: '/api/auth/:path*',
        destination: 'https://protrack-auth-service.staging.redpay.africa/api/v1/:path*',
      },
    ];
  },
  
  // ✅ Updated from deprecated 'domains' to 'remotePatterns'
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'redpay-merchant-documents.s3.eu-west-2.amazonaws.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;