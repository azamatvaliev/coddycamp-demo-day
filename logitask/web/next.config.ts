import path from 'node:path';
import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV !== 'production';
// https faqat haqiqiy domenda (Vercel). Lokal http://localhost da bu qoidalar CSS/JS yuklanishini buzadi
const https = (process.env.NEXT_PUBLIC_SITE_URL ?? '').startsWith('https://');
const api = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api');
const apiOrigin = api.origin;
const wsOrigin = apiOrigin.replace(/^http/, 'ws');

/**
 * Brauzer xavfsizlik sarlavhalari.
 * CSP: skriptlar faqat o'z saytimizdan, so'rovlar faqat o'z API mizga — begona kod yuklanmaydi va ma'lumot chetga ketmaydi.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${apiOrigin}`,
  "font-src 'self'",
  `connect-src 'self' ${apiOrigin} ${wsOrigin}${dev ? ' ws://localhost:* http://localhost:*' : ''}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(https ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig: NextConfig = {
  // Sinov nusxasi ishlab turgan saytning .next papkasini buzmasligi uchun
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  // Lokal monorepo: lockfile'lar bir nechta — loyiha ildizini aniq ko'rsatamiz.
  // Vercel'da qo'ymaymiz: u ildizni o'zi belgilaydi, aks holda server fayllarini topolmaydi.
  ...(process.env.VERCEL ? {} : { outputFileTracingRoot: path.join(__dirname, '..') }),
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: csp },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        ...(!https ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]),
      ],
    }];
  },
};

export default nextConfig;
