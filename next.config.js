const { version } = require('./package.json');

const KOMIT = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7);

const CSP_DASAR = [{ key: 'Content-Security-Policy', value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self'" }];
const BERKAS_STATIS = 'html|png|jpe?g|gif|svg|webp|avif|ico|bmp|wav|mp3|ogg|m4a|mp4|webm|woff2?|ttf|otf|eot|txt|map|js|wasm';

const nextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  experimental: { staleTimes: { dynamic: 300, static: 1800 } },
  turbopack: { resolveAlias: { '@aws-sdk/client-s3': './lib/umum/modul-kosong.js' } },
  env: {
    NEXT_PUBLIC_VERSI_APP: version,
    NEXT_PUBLIC_KOMIT_APP: KOMIT,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
      { source: '/api/:path*', headers: CSP_DASAR },
      { source: '/_next/:path*', headers: CSP_DASAR },
      { source: `/:berkas(.*\\.(?:${BERKAS_STATIS}))`, headers: CSP_DASAR },
    ];
  },
};

module.exports = nextConfig