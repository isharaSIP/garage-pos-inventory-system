/**
 * POST /api/auth/logout
 *
 * Logs out the current user by clearing the auth-token cookie.
 */

import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json(
    { message: 'Logged out successfully' },
    { status: 200 }
  );

  // Clear the auth cookie by setting maxAge to 0
  response.cookies.set('auth-token', '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  return response;
}
