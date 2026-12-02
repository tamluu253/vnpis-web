import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const BOT_UA_REGEX =
  /googlebot|adsbot-google|mediapartners-google|google-inspectiontool|googleother|bingbot|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebot|facebookexternalhit|ia_archiver|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|applebot|crawler|spider|bot\b/i;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Strictly hide & block /hrm and /api/hrm from Googlebot, crawlers, and search indexing
  if (
    pathname === '/hrm' ||
    pathname.startsWith('/hrm/') ||
    pathname.startsWith('/api/hrm')
  ) {
    const userAgent = request.headers.get('user-agent') || '';
    if (BOT_UA_REGEX.test(userAgent)) {
      return new NextResponse(null, {
        status: 404,
        headers: {
          'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      });
    }

    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
    response.headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate');
    return response;
  }

  // Skip static assets, api routes, _next files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.match(/\.(jpg|jpeg|png|gif|webp|svg|ico|css|js|pdf|mp4|txt|xml)$/i)
  ) {
    return NextResponse.next();
  }

  // Handle .html extensions: 301 redirect to clean path or /blog
  if (pathname.endsWith('.html')) {
    const cleanPath = pathname.replace(/\.html$/, '');
    // If root .html or common page
    if (cleanPath === '/index' || cleanPath === '' || cleanPath === '/') {
      return NextResponse.redirect(new URL('/', request.url), 301);
    }
    if (cleanPath === '/about' || cleanPath === '/contact' || cleanPath === '/blog' || cleanPath === '/faq') {
      return NextResponse.redirect(new URL(cleanPath, request.url), 301);
    }
    return NextResponse.redirect(new URL('/blog', request.url), 301);
  }

  // Handle legacy category, tag, author, feed, wp-content paths
  if (
    pathname.startsWith('/category/') ||
    pathname.startsWith('/tag/') ||
    pathname.startsWith('/author/') ||
    pathname.startsWith('/feed') ||
    pathname.startsWith('/wp-content') ||
    pathname.startsWith('/wp-includes')
  ) {
    return NextResponse.redirect(new URL('/blog', request.url), 301);
  }

  // Handle legacy blog paths: /kien-thuc, /tin-tuc, /bai-viet
  for (const prefix of ['/kien-thuc', '/tin-tuc', '/bai-viet']) {
    if (pathname === prefix || pathname === `${prefix}/`) {
      return NextResponse.redirect(new URL('/blog', request.url), 301);
    }
    if (pathname.startsWith(`${prefix}/`)) {
      const slug = pathname.slice(prefix.length + 1);
      return NextResponse.redirect(new URL(`/blog/${slug}`, request.url), 301);
    }
  }

  // Handle other legacy redirects
  if (pathname === '/ebook-in-pad' || pathname === '/ebook-in-pad/') {
    return NextResponse.redirect(new URL('/so-tay-in-pad', request.url), 301);
  }
  if (pathname === '/products/cij-printers' || pathname === '/products/cij-printers/') {
    return NextResponse.redirect(new URL('/products/cij-ink', request.url), 301);
  }
  if (pathname === '/products/rfid-warehouse-sme' || pathname === '/products/rfid-warehouse-sme/') {
    return NextResponse.redirect(new URL('/products/consumables', request.url), 301);
  }
  if (pathname === '/products/tij-printers' || pathname === '/products/tij-printers/') {
    return NextResponse.redirect(new URL('/products/tij-ink', request.url), 301);
  }

  // Handle legacy san-pham & dich-vu paths
  if (pathname.startsWith('/san-pham/')) {
    return NextResponse.redirect(new URL('/products', request.url), 301);
  }
  if (pathname.startsWith('/dich-vu/')) {
    return NextResponse.redirect(new URL('/services', request.url), 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
