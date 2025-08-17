import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limiting (for production, use Redis or similar)
const rateLimit = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 100, // per window per IP
};

function getRateLimitKey(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0] : request.ip || 'unknown';
  return `rate_limit:${ip}`;
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const limit = rateLimit.get(key);

  if (!limit) {
    rateLimit.set(key, { count: 1, resetTime: now + RATE_LIMIT.windowMs });
    return false;
  }

  if (now > limit.resetTime) {
    rateLimit.set(key, { count: 1, resetTime: now + RATE_LIMIT.windowMs });
    return false;
  }

  if (limit.count >= RATE_LIMIT.maxRequests) {
    return true;
  }

  limit.count++;
  return false;
}

export function middleware(request: NextRequest) {
  // Only apply rate limiting to API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    const rateLimitKey = getRateLimitKey(request);
    
    if (isRateLimited(rateLimitKey)) {
      console.log(`🚫 Rate limit exceeded for ${rateLimitKey}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded. Please try again later.',
          provider: 'system'
        },
        { 
          status: 429,
          headers: {
            'Retry-After': '900', // 15 minutes
          }
        }
      );
    }

    console.log(`✅ Request allowed for ${rateLimitKey}`);
  }

  // Add security headers
  const response = NextResponse.next();
  
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Add cache headers for static assets
  if (request.nextUrl.pathname.startsWith('/_next/static/')) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  return response;
}

export const config = {
  matcher: [
    '/api/:path*',
    '/_next/static/:path*',
  ],
};