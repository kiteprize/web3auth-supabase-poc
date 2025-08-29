import { NextRequest, NextResponse } from 'next/server';
import { JWTManager } from '@/lib/auth/jwt';
import jwt from 'jsonwebtoken';

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 Token storage request received');
    const body = await request.json();
    const { web3authToken, userInfo } = body;

    let userData;

    if (userInfo) {
      // Use provided user info directly
      console.log('📋 Using provided user info:', userInfo);
      userData = userInfo;
    } else if (web3authToken && web3authToken !== 'mock') {
      // Try to decode actual Web3Auth JWT
      console.log('🔍 Decoding Web3Auth token...');
      const decoded = jwt.decode(web3authToken) as any;
      
      if (!decoded || !decoded.sub) {
        console.error('❌ Invalid Web3Auth token:', { decoded });
        return NextResponse.json(
          { error: 'Invalid Web3Auth token' },
          { status: 400 }
        );
      }
      
      userData = decoded;
    } else {
      console.error('❌ No user info or token provided');
      return NextResponse.json(
        { error: 'User information is required' },
        { status: 400 }
      );
    }

    console.log('✅ User data received:', { 
      sub: userData.sub, 
      email: userData.email, 
      name: userData.name 
    });

    // Create our own JWT token with user information
    const ourToken = JWTManager.createToken({
      sub: userData.sub,
      email: userData.email,
      name: userData.name,
      picture: userData.picture,
      verifier: userData.verifier,
      verifierId: userData.verifierId,
    });

    console.log('🍪 Setting JWT cookie...');
    // Set JWT as HTTP-only cookie
    const response = NextResponse.json({ success: true });
    response.cookies.set('web3auth_jwt', ourToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60, // 24 hours
      path: '/',
    });

    console.log('✅ JWT cookie set successfully');
    return response;
  } catch (error) {
    console.error('❌ Token storage error:', error);
    return NextResponse.json(
      { error: 'Failed to store token' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const response = NextResponse.json({ success: true });
    response.cookies.delete('web3auth_jwt');
    return response;
  } catch (error) {
    console.error('Token deletion error:', error);
    return NextResponse.json(
      { error: 'Failed to delete token' },
      { status: 500 }
    );
  }
}