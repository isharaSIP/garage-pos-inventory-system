/**
 * GET  /api/suppliers – List all suppliers (authenticated)
 * POST /api/suppliers – Create a new supplier (admin only)
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Supplier from '@/models/Supplier';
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

    const suppliers = await Supplier.find({}).sort({ name: 1 });

    return NextResponse.json({ suppliers }, { status: 200 });
  } catch (error) {
    console.error('Get suppliers error:', error);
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

    if (!body.name) {
      return NextResponse.json(
        { error: 'Supplier name is required' },
        { status: 400 }
      );
    }

    const supplier = await Supplier.create(body);

    return NextResponse.json(
      { message: 'Supplier created successfully', supplier },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create supplier error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
