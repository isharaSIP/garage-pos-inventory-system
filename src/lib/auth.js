/**
 * Authentication Helper Functions
 * 
 * Provides JWT token signing/verification and password
 * hashing/comparison utilities for the auth system.
 */

import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Sign a JWT token with the given payload.
 * Token expires in 8 hours.
 * @param {Object} payload - Data to encode in the token
 * @returns {string} Signed JWT token
 */
export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
}

/**
 * Verify and decode a JWT token.
 * @param {string} token - JWT token to verify
 * @returns {Object|null} Decoded payload or null if invalid
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Hash a plain-text password using bcrypt.
 * Uses 12 salt rounds for strong security.
 * @param {string} password - Plain-text password
 * @returns {Promise<string>} Hashed password
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

/**
 * Compare a plain-text password against a bcrypt hash.
 * @param {string} password - Plain-text password to check
 * @param {string} hash - Stored bcrypt hash
 * @returns {Promise<boolean>} True if passwords match
 */
export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}
