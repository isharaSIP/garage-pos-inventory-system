/**
 * GET /api/auth/me
 *
 * Returns the currently authenticated user's profile.
 * Requires valid auth-token cookie.
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { authenticate } from '@/lib/middleware';

export async function GET(request) {
  try {
    const user = authenticate(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required. Please log in.' },
        { status: 401 }
      );
    }

    await dbConnect();

    // Fetch full user data from DB (password excluded by default via select: false)
    const currentUser = await User.findById(user.id);

    if (!currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user: currentUser }, { status: 200 });
  } catch (error) {
    console.error('Get current user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
