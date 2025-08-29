import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/server';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    const response = NextResponse.json({
      isAuthenticated: session.isAuthenticated,
      user: session.isAuthenticated ? session.user : null
    });

    // Add cache control headers to prevent stale responses
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
    return response;
  } catch (error) {
    console.error('Error checking auth status:', error);
    const errorResponse = NextResponse.json(
      { isAuthenticated: false, user: null },
      { status: 500 }
    );
    
    // Also add cache control to error responses
    errorResponse.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    errorResponse.headers.set('Pragma', 'no-cache');
    errorResponse.headers.set('Expires', '0');
    
    return errorResponse;
  }
}