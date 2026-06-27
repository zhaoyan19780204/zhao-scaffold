import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Docker 部署需 standalone output
  output: process.env.NODE_ENV === 'production' ? 'standalone' : undefined,
};

export default nextConfig;
