/**
 * GET  /api/stock – List stock transactions (admin only, paginated)
 * POST /api/stock – Record a stock transaction (admin only)
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import StockTransaction from '@/models/StockTransaction';
import SparePart from '@/models/SparePart';
import { authorize } from '@/lib/middleware';

export async function GET(request) {
  try {
    const auth = authorize(request, ['admin']);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await dbConnect();

    const { searchParams } = request.nextUrl;
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;

    const total = await StockTransaction.countDocuments();
    const transactions = await StockTransaction.find({})
      .populate('partId', 'name partNumber')
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return NextResponse.json(
      {
        transactions,
        total,
        page,
        pages: Math.ceil(total / limit),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get stock transactions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = authorize(request, ['admin']);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await dbConnect();

    const { partId, type, quantity, reason } = await request.json();

    if (!partId || !type || quantity === undefined || quantity === null) {
      return NextResponse.json(
        { error: 'partId, type, and quantity are required' },
        { status: 400 }
      );
    }

    if (!['stock_in', 'adjustment'].includes(type)) {
      return NextResponse.json(
        { error: 'Type must be "stock_in" or "adjustment"' },
        { status: 400 }
      );
    }

    // Find the part
    const part = await SparePart.findById(partId);
    if (!part) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 });
    }

    const previousStock = part.stockQuantity;
    const newStock = previousStock + quantity;

    if (newStock < 0) {
      return NextResponse.json(
        { error: 'Stock cannot go below zero. Current stock: ' + previousStock },
        { status: 400 }
      );
    }

    // Update part stock atomically
    await SparePart.findByIdAndUpdate(partId, {
      $inc: { stockQuantity: quantity },
    });

    // Create the stock transaction record
    const transaction = await StockTransaction.create({
      partId,
      type,
      quantity,
      previousStock,
      newStock,
      reason: reason || '',
      performedBy: auth.user.id,
    });

    // Populate references for the response
    await transaction.populate('partId', 'name partNumber');
    await transaction.populate('performedBy', 'name');

    return NextResponse.json(
      { message: 'Stock transaction recorded', transaction },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create stock transaction error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
