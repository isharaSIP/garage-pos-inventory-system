/**
 * GET    /api/parts/[id] – Get a single part (authenticated)
 * PUT    /api/parts/[id] – Update a part (admin only)
 * DELETE /api/parts/[id] – Delete a part (admin only)
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SparePart from '@/models/SparePart';
import { authenticate, authorize } from '@/lib/middleware';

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

    const part = await SparePart.findById(id);

    if (!part) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 });
    }

    return NextResponse.json({ part }, { status: 200 });
  } catch (error) {
    console.error('Get part error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const auth = authorize(request, ['admin']);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    await dbConnect();

    const body = await request.json();

    if (body.costPrice != null && body.sellingPrice != null) {
      body.profitPrice = Number((Number(body.sellingPrice) - Number(body.costPrice)).toFixed(2));
    }

    const updatedPart = await SparePart.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedPart) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 });
    }

    return NextResponse.json(
      { message: 'Part updated successfully', part: updatedPart },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update part error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const auth = authorize(request, ['admin']);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    await dbConnect();

    const deletedPart = await SparePart.findByIdAndDelete(id);

    if (!deletedPart) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 });
    }

    return NextResponse.json(
      { message: 'Part deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete part error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
