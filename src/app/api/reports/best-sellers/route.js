/**
 * GET /api/reports/best-sellers
 *
 * Returns top 10 best-selling parts by quantity for a given period.
 * Admin only. Query param: period ('week', 'month', 'year', default 'month').
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Sale from '@/models/Sale';
import { authorize } from '@/lib/middleware';

export async function GET(request) {
  try {
    const auth = authorize(request, ['admin']);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await dbConnect();

    const { searchParams } = request.nextUrl;
    const period = searchParams.get('period') || 'month';

    // Calculate the start date based on the period
    const now = new Date();
    let startDate;

    switch (period) {
      case 'week':
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'year':
        startDate = new Date(now);
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      case 'month':
      default:
        startDate = new Date(now);
        startDate.setMonth(startDate.getMonth() - 1);
        break;
    }

    const bestSellers = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        // Unwind the items array so each item becomes a separate document
        $unwind: '$items',
      },
      {
        // Group by part ID to sum quantities
        $group: {
          _id: '$items.partId',
          partName: { $first: '$items.name' },
          partNumber: { $first: '$items.partNumber' },
          totalQuantitySold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.total' },
        },
      },
      {
        $sort: { totalQuantitySold: -1 },
      },
      {
        $limit: 10,
      },
      {
        $project: {
          _id: 0,
          partId: '$_id',
          partName: 1,
          partNumber: 1,
          totalQuantitySold: 1,
          totalRevenue: 1,
        },
      },
    ]);

    return NextResponse.json(
      {
        period,
        startDate: startDate.toISOString().split('T')[0],
        endDate: now.toISOString().split('T')[0],
        bestSellers,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Best sellers report error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
