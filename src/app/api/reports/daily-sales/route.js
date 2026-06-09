/**
 * GET /api/reports/daily-sales
 *
 * Returns aggregated sales for a specific date.
 * Admin only. Query param: date (YYYY-MM-DD, defaults to today).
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
    const dateParam = searchParams.get('date');

    let startOfDay, endOfDay, formattedDate;

    if (dateParam) {
      // dateParam is YYYY-MM-DD
      startOfDay = new Date(`${dateParam}T00:00:00+05:30`);
      endOfDay = new Date(startOfDay);
      endOfDay.setDate(endOfDay.getDate() + 1);
      formattedDate = dateParam;
    } else {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const parts = formatter.formatToParts(new Date());
      const yearStr = parts.find(p => p.type === 'year').value;
      const monthStr = parts.find(p => p.type === 'month').value;
      const dayStr = parts.find(p => p.type === 'day').value;

      startOfDay = new Date(`${yearStr}-${monthStr}-${dayStr}T00:00:00+05:30`);
      endOfDay = new Date(startOfDay);
      endOfDay.setDate(endOfDay.getDate() + 1);
      formattedDate = `${yearStr}-${monthStr}-${dayStr}`;
    }

    const result = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay, $lt: endOfDay },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$totalAmount' },
          salesCount: { $sum: 1 },
          totalItems: { $sum: { $size: '$items' } },
        },
      },
    ]);

    const summary = result[0] || { totalAmount: 0, salesCount: 0, totalItems: 0 };

    return NextResponse.json(
      {
        date: formattedDate,
        totalSales: summary.salesCount,
        totalAmount: summary.totalAmount,
        salesCount: summary.salesCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Daily sales report error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
