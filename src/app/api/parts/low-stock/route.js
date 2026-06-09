/**
 * GET /api/parts/low-stock
 *
 * Returns all parts where stockQuantity <= reorderLevel.
 * Requires authentication.
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SparePart from '@/models/SparePart';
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

    // Use $expr to compare two fields within the same document
    const lowStockParts = await SparePart.find({
      $expr: { $lte: ['$stockQuantity', '$reorderLevel'] },
    }).sort({ stockQuantity: 1 });

    return NextResponse.json({ parts: lowStockParts }, { status: 200 });
  } catch (error) {
    console.error('Get low stock parts error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
