/**
 * GET  /api/sales – List sales with filters and pagination
 * POST /api/sales – Create a new sale (authenticated)
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Sale from '@/models/Sale';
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

    const { searchParams } = request.nextUrl;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;

    const filter = {};

    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    // Search by invoice number
    if (search) {
      filter.invoiceNumber = { $regex: search, $options: 'i' };
    }

    const total = await Sale.countDocuments(filter);
    const sales = await Sale.find(filter)
      .populate('soldBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return NextResponse.json(
      {
        sales,
        total,
        page,
        pages: Math.ceil(total / limit),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get sales error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = authenticate(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required. Please log in.' },
        { status: 401 }
      );
    }

    await dbConnect();

    const {
      items,
      discount = 0,
      paymentMethod = 'cash',
      customerName = '',
      customerPhone = '',
    } = await request.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'At least one item is required' },
        { status: 400 }
      );
    }

    // Validate all items and build sale items
    const saleItems = [];
    let subtotal = 0;

    for (const item of items) {
      const { partId, quantity } = item;

      if (!partId || !quantity || quantity < 1) {
        return NextResponse.json(
          { error: 'Each item must have a valid partId and quantity >= 1' },
          { status: 400 }
        );
      }

      const part = await SparePart.findById(partId);
      if (!part) {
        return NextResponse.json(
          { error: `Part not found: ${partId}` },
          { status: 404 }
        );
      }

      if (part.stockQuantity < quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for "${part.name}". Available: ${part.stockQuantity}, Requested: ${quantity}`,
          },
          { status: 400 }
        );
      }

      const itemTotal = part.sellingPrice * quantity;
      subtotal += itemTotal;

      saleItems.push({
        partId: part._id,
        partNumber: part.partNumber,
        name: part.name,
        quantity,
        unitPrice: part.sellingPrice,
        total: itemTotal,
      });
    }

    // Reduce stock for each item atomically
    for (const saleItem of saleItems) {
      await SparePart.findByIdAndUpdate(saleItem.partId, {
        $inc: { stockQuantity: -saleItem.quantity },
      });
    }

    // Generate invoice number
    const invoiceNumber = await Sale.generateInvoiceNumber();

    // Calculate total
    const totalAmount = subtotal - discount;

    // Create the sale
    const sale = await Sale.create({
      invoiceNumber,
      items: saleItems,
      subtotal,
      discount,
      totalAmount,
      paymentMethod,
      customerName,
      customerPhone,
      soldBy: user.id,
    });

    // Populate for response
    await sale.populate('soldBy', 'name');
    await sale.populate('items.partId', 'name partNumber');

    return NextResponse.json(
      { message: 'Sale completed successfully', sale },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create sale error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
