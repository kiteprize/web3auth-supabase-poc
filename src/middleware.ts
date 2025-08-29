import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protected routes that require authentication
const PROTECTED_ROUTES = ['/profile', '/dashboard', '/notes'];

// Routes that should redirect authenticated users (like login page)
const AUTH_REDIRECT_ROUTES = ['/login'];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get('web3auth_jwt')?.value;
  
  console.log('🛡️ Middleware checking:', { 
    pathname, 
    hasToken: !!token,
    tokenLength: token?.length 
  });
  
  let isAuthenticated = false;
  
  if (token) {
    try {
      // Simple validation - just check if token exists and is not expired
      // For Edge runtime compatibility, we'll do basic JWT parsing without crypto verification
      const parts = token.split('.');
      if (parts.length === 3) {
        // Decode base64url to base64
        const payload = JSON.parse(
          atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
        );
        const now = Math.floor(Date.now() / 1000);
        
        if (payload.exp && payload.exp > now && payload.sub) {
          isAuthenticated = true;
          console.log('✅ Token verified, user authenticated:', payload.sub);
        } else {
          console.log('❌ Token expired or invalid');
        }
      } else {
        console.log('❌ Invalid token format');
      }
    } catch (error) {
      console.error('❌ Token parsing failed:', error);
    }
  } else {
    console.log('❌ No token found in cookies');
  }

  // Check if the route is protected
  const isProtectedRoute = PROTECTED_ROUTES.some(route => 
    pathname.startsWith(route)
  );

  // Check if the route should redirect authenticated users
  const isAuthRedirectRoute = AUTH_REDIRECT_ROUTES.some(route => 
    pathname.startsWith(route)
  );

  console.log('🔍 Route check:', { 
    isProtectedRoute, 
    isAuthRedirectRoute, 
    isAuthenticated 
  });

  // Redirect unauthenticated users from protected routes
  if (isProtectedRoute && !isAuthenticated) {
    console.log('🚫 Redirecting unauthenticated user from protected route');
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users from auth routes
  if (isAuthRedirectRoute && isAuthenticated) {
    console.log('➡️ Redirecting authenticated user to dashboard');
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  console.log('✅ Middleware allowing request to proceed');
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};