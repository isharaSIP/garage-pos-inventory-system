/**
 * PUT    /api/suppliers/[id] – Update a supplier (admin only)
 * DELETE /api/suppliers/[id] – Delete a supplier (admin only)
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Supplier from '@/models/Supplier';
import { authorize } from '@/lib/middleware';

export async function PUT(request, { params }) {
  try {
    const auth = authorize(request, ['admin']);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    await dbConnect();

    const body = await request.json();

    const updatedSupplier = await Supplier.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedSupplier) {
      return NextResponse.json(
        { error: 'Supplier not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Supplier updated successfully', supplier: updatedSupplier },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update supplier error:', error);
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

    const deletedSupplier = await Supplier.findByIdAndDelete(id);

    if (!deletedSupplier) {
      return NextResponse.json(
        { error: 'Supplier not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Supplier deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete supplier error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
