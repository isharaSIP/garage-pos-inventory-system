/**
 * GET /api/reports/monthly-sales
 *
 * Returns daily sales breakdown for a given month.
 * Admin only. Query params: year, month (defaults to current).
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
    const now = new Date();
    const year = parseInt(searchParams.get('year')) || now.getFullYear();
    const month = parseInt(searchParams.get('month')) || now.getMonth() + 1;

    // Build date range for the month in Asia/Colombo timezone (+05:30)
    const monthStr = String(month).padStart(2, '0');
    const startOfMonth = new Date(`${year}-${monthStr}-01T00:00:00+05:30`);

    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextMonthStr = String(nextMonth).padStart(2, '0');
    const endOfMonth = new Date(`${nextYear}-${nextMonthStr}-01T00:00:00+05:30`);

    const dailySales = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth, $lt: endOfMonth },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Colombo' },
          },
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          totalAmount: 1,
          count: 1,
        },
      },
    ]);

    // Calculate totals
    const totalAmount = dailySales.reduce((sum, day) => sum + day.totalAmount, 0);
    const totalCount = dailySales.reduce((sum, day) => sum + day.count, 0);

    return NextResponse.json(
      {
        year,
        month,
        dailySales,
        totalAmount,
        totalCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Monthly sales report error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
