//import type { NextConfig } from "next";
 
// const nextConfig: NextConfig = {
//   /* config options here */
// };
 
// export default nextConfig;
 
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        protocol: 'https',
        hostname: 'ui-avatars.com',
      },
    ],
  },
};
 
export default nextConfig;
// import type { NextConfig } from 'next';

// const nextConfig: NextConfig = {
//   reactStrictMode: true,
  
//   async rewrites() {
//     return [
//       {
//         source: '/api/reporting/:path*',
//         destination: 'https://protrack-reporting.staging.redpay.africa/api/v1/:path*',
//       },
//       {
//         source: '/api/auth/:path*',
//         destination: 'https://protrack-auth-service.staging.redpay.africa/api/v1/:path*',
//       },
//     ];
//   },
  
//   images: {
//     domains: ['redpay-merchant-documents.s3.eu-west-2.amazonaws.com'],
//   },
// };

// export default nextConfig;