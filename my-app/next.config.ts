import type { NextConfig } from 'next';

// Logos and icons keep the same file name when they are replaced, so browsers hold them for a day at most.
const ASSET_CACHE = 'public, max-age=86400, stale-while-revalidate=604800';

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: ASSET_CACHE }] },
      { source: '/icons/:path*', headers: [{ key: 'Cache-Control', value: ASSET_CACHE }] },
    ];
  },
};

export default nextConfig;
