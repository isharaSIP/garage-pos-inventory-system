/**
 * GET /api/sales/[id] – Get a single sale with full details
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Sale from '@/models/Sale';
import { authenticate } from '@/lib/middleware';

export async function GET(request, { params }) {
  try {
    const user = authenticate(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required. Please log in.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    await dbConnect();

    const sale = await Sale.findById(id)
      .populate('soldBy', 'name email')
      .populate('items.partId', 'name partNumber category brand');

    if (!sale) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    return NextResponse.json({ sale }, { status: 200 });
  } catch (error) {
    console.error('Get sale error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
