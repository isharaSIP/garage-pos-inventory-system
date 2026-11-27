/**
 * GET  /api/parts – List spare parts with search, filter, pagination
 * POST /api/parts – Create a new spare part (admin only)
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SparePart from '@/models/SparePart';
import { authenticate, authorize } from '@/lib/middleware';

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

    const { searchParams } = request.nextUrl;
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const brand = searchParams.get('brand') || '';
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;

    // Build query filter
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { partNumber: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (brand) {
      filter.brand = { $regex: brand, $options: 'i' };
    }

    const total = await SparePart.countDocuments(filter);
    const parts = await SparePart.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return NextResponse.json(
      {
        parts,
        total,
        page,
        pages: Math.ceil(total / limit),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get parts error:', error);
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

    const body = await request.json();

    // Validate required fields
    const requiredFields = ['partNumber', 'name', 'category', 'costPrice', 'sellingPrice'];
    const missing = requiredFields.filter((field) => !body[field] && body[field] !== 0);

    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missing.join(', ')}` },
        { status: 400 }
      );
    }

    if (body.costPrice != null && body.sellingPrice != null) {
      body.profitPrice = Number((Number(body.sellingPrice) - Number(body.costPrice)).toFixed(2));
    }

    const part = await SparePart.create(body);

    return NextResponse.json(
      { message: 'Part created successfully', part },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create part error:', error);
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'A part with this part number already exists' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
