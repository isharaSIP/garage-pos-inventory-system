/**
 * API Route Auth Middleware
 * 
 * Provides authentication and role-based authorization
 * helpers for protecting API routes.
 */

import { verifyToken } from './auth';

/**
 * Authenticate a request by extracting and verifying the JWT
 * from the 'auth-token' cookie.
 * @param {Request} request - The incoming request object
 * @returns {Object|null} Decoded user payload or null if not authenticated
 */
export function authenticate(request) {
  const cookieHeader = request.cookies.get('auth-token');
  const token = cookieHeader?.value;

  if (!token) return null;

  const decoded = verifyToken(token);
  return decoded || null;
}

/**
 * Authorize a request by checking authentication and role membership.
 * @param {Request} request - The incoming request object
 * @param {string[]} roles - Array of allowed role names (e.g., ['admin', 'staff'])
 * @returns {Object} { user } on success, or { error, status } on failure
 */
export function authorize(request, roles) {
  const user = authenticate(request);

  if (!user) {
    return { error: 'Authentication required. Please log in.', status: 401 };
  }

  if (!roles.includes(user.role)) {
    return { error: 'Access denied. Insufficient permissions.', status: 403 };
  }

  return { user };
}
