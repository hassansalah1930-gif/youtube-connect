import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_SECRET_PATH = process.env.ADMIN_SECRET_PATH || "admin-panel-x7k9m2";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

// Paths that require admin authentication
const adminPaths = [
  `/${ADMIN_SECRET_PATH}/dashboard`,
  `/${ADMIN_SECRET_PATH}/channels`,
  `/${ADMIN_SECRET_PATH}/categories`,
  `/${ADMIN_SECRET_PATH}/settings`,
  `/${ADMIN_SECRET_PATH}/faq`,
  `/${ADMIN_SECRET_PATH}/reports`,
];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check if this is an admin path
  const isAdminPath = adminPaths.some(path => pathname.startsWith(path));

  if (isAdminPath) {
    // Check for admin auth cookie
    const authCookie = request.cookies.get('admin-auth');

    // Also check for basic auth header (for API calls)
    const authHeader = request.headers.get('authorization');

    let isAuthenticated = false;

    if (authCookie?.value === 'true') {
      isAuthenticated = true;
    } else if (authHeader && ADMIN_PASSWORD) {
      // Basic auth: "Basic base64(username:password)"
      try {
        const encoded = authHeader.split(' ')[1];
        const decoded = atob(encoded);
        const [, password] = decoded.split(':');
        if (password === ADMIN_PASSWORD) {
          isAuthenticated = true;
        }
      } catch {
        // Invalid auth header
      }
    }

    if (!isAuthenticated) {
      // Redirect to login page
      const loginUrl = new URL(`/${ADMIN_SECRET_PATH}/login`, request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)",
  ],
};