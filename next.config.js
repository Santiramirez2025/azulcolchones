const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ============================================================================
  // CORE CONFIGURATION
  // ============================================================================
  reactStrictMode: true,
  poweredByHeader: false,
  output: 'standalone',
  // Evita que Next infiera mal la raíz cuando hay otro lockfile en $HOME.
  outputFileTracingRoot: path.join(__dirname),
  
  // ============================================================================
  // COMPILER OPTIMIZATIONS
  // ============================================================================
  compiler: {
    // Remove console in production (excepto error/warn)
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
    
    // Remove React DevTools en production
    reactRemoveProperties: process.env.NODE_ENV === 'production' ? {
      properties: ['^data-test'],
    } : false,
  },
  
  // ============================================================================
  // COMPRESSION
  // ============================================================================
  compress: true,
  
  // ============================================================================
  // EXTERNAL PACKAGES - Prisma
  // ============================================================================
  serverExternalPackages: ['@prisma/client', 'bcryptjs'],
  
  // ============================================================================
  // IMAGE OPTIMIZATION ✅
  // ============================================================================
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        // Imágenes subidas desde el panel admin a Vercel Blob
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
    ],
    
    // AVIF primero (mejor compresión)
    formats: ['image/avif', 'image/webp'],
    
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    
    // Cache 1 año
    minimumCacheTTL: 60 * 60 * 24 * 365,
    
    // SVG handling: SVGs vienen solo de /public, nunca remotos.
    // Si se necesita SVG remoto, validar MIME y volver a habilitar con CSP.
    dangerouslyAllowSVG: false,

    // Dev sin optimización (más rápido)
    unoptimized: process.env.NODE_ENV === 'development',
  },
  
  // ============================================================================
  // HEADERS - SECURITY + PERFORMANCE ✅
  // ============================================================================
  async headers() {
    return [
      // Global Headers
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            // CSP enforced. 'unsafe-inline' / 'unsafe-eval' siguen porque
            // GA/Meta Pixel/Vercel Analytics inyectan scripts inline y eval.
            // Etapa 6: pasar a nonces server-side y sacar ambos.
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://connect.facebook.net https://va.vercel-scripts.com https://analytics.tiktok.com https://www.clarity.ms https://*.clarity.ms",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data: https://fonts.gstatic.com",
              "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.facebook.com https://www.facebook.com https://va.vercel-scripts.com https://*.vercel.app https://analytics.tiktok.com https://*.clarity.ms https://*.supabase.co",
              "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
              "frame-ancestors 'self'",
              "form-action 'self'",
              "base-uri 'self'",
              "object-src 'none'",
              // Solo en producción (HTTPS). En dev sobre HTTP (ej. IP de LAN)
              // rompería la carga de CSS/imágenes al forzar HTTPS.
              ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : []),
            ].join('; '),
          },
        ],
      },
      
      // Images cache
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      
      // Fonts cache
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      
      // Next.js static files
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      
      // Service Worker
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
          {
            key: 'Service-Worker-Allowed',
            value: '/',
          },
        ],
      },
      
      // Manifest
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400',
          },
        ],
      },
    ]
  },
  
  // ============================================================================
  // REDIRECTS ✅
  // ============================================================================
  async redirects() {
    return [
      // Catálogo viejo (data/productos.ts, precios desactualizados) → catálogo real (DB).
      // Evita el conflicto de precios que hacía perder ventas.
      { source: '/piero-fabrica', destination: '/catalogo', permanent: true },
      { source: '/piero-fabrica/:slug*', destination: '/catalogo', permanent: true },

      // Descomentá para redirect www → non-www
      // {
      //   source: '/:path*',
      //   has: [
      //     {
      //       type: 'host',
      //       value: 'www.azulcolchones.com',
      //     },
      //   ],
      //   destination: 'https://azulcolchones.com/:path*',
      //   permanent: true,
      // },
    ]
  },
  
  // ============================================================================
  // EXPERIMENTAL FEATURES - NEXT.JS 15 COMPATIBLE ✅
  // ============================================================================
  experimental: {
    // Optimize package imports
    optimizePackageImports: [
      'framer-motion',
      'lucide-react',
      '@radix-ui/react-icons',
      'date-fns',
    ],
    
    // CSS optimization — DESACTIVADO: critters puede romper la entrega de CSS
    // (páginas sin estilos en prod). El beneficio es marginal y el riesgo alto.
    optimizeCss: false,
    
    // Server actions
    serverActions: {
      bodySizeLimit: '2mb',
      allowedOrigins: ['localhost:3000'],
    },
  },
  
  // ============================================================================
  // WEBPACK OPTIMIZATION ✅
  // ============================================================================
  webpack: (config, { dev, isServer }) => {
    // Production optimizations
    if (!dev && !isServer) {
      config.optimization = {
        ...config.optimization,
        
        moduleIds: 'deterministic',
        runtimeChunk: 'single',
        
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            default: false,
            vendors: false,
            
            // Vendor chunk
            vendor: {
              name: 'vendor',
              chunks: 'all',
              test: /node_modules/,
              priority: 20,
            },
            
            // React chunk
            react: {
              name: 'react',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 40,
              reuseExistingChunk: true,
            },
            
            // Framer Motion
            framer: {
              name: 'framer',
              test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
              priority: 30,
              reuseExistingChunk: true,
            },
            
            // Lucide Icons
            icons: {
              name: 'icons',
              test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
              priority: 35,
              reuseExistingChunk: true,
            },
            
            // Common chunk
            common: {
              name: 'common',
              minChunks: 2,
              priority: 10,
              reuseExistingChunk: true,
              enforce: true,
            },
          },
        },
      }
    }
    
    return config
  },
  
  // ============================================================================
  // OTHER SETTINGS ✅
  // ============================================================================
  
  // Trailing slash
  trailingSlash: false,
  
  // ETags
  generateEtags: true,
  
  // Page extensions
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
}

module.exports = nextConfig