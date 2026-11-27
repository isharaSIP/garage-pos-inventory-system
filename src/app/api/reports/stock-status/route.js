/**
 * GET /api/reports/stock-status
 *
 * Returns all parts grouped by category with stock info
 * and total inventory value.
 * Admin only.
 */

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SparePart from '@/models/SparePart';
import { authorize } from '@/lib/middleware';

export async function GET(request) {
  try {
    const auth = authorize(request, ['admin']);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await dbConnect();

    const stockStatus = await SparePart.aggregate([
      {
        $group: {
          _id: '$category',
          parts: {
            $push: {
              _id: '$_id',
              partNumber: '$partNumber',
              name: '$name',
              brand: '$brand',
              stockQuantity: '$stockQuantity',
              reorderLevel: '$reorderLevel',
              costPrice: '$costPrice',
              sellingPrice: '$sellingPrice',
              inventoryValue: { $multiply: ['$stockQuantity', '$costPrice'] },
              inventoryProfit: {
                $multiply: [
                  '$stockQuantity',
                  { $subtract: ['$sellingPrice', '$costPrice'] },
                ],
              },
            },
          },
          totalParts: { $sum: 1 },
          totalStock: { $sum: '$stockQuantity' },
          categoryInventoryValue: {
            $sum: { $multiply: ['$stockQuantity', '$costPrice'] },
          },
          categoryInventoryProfit: {
            $sum: {
              $multiply: [
                '$stockQuantity',
                { $subtract: ['$sellingPrice', '$costPrice'] },
              ],
            },
          },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          parts: 1,
          totalParts: 1,
          totalStock: 1,
          categoryInventoryValue: 1,
          categoryInventoryProfit: 1,
        },
      },
    ]);

    // Calculate overall totals
    const totalInventoryValue = stockStatus.reduce(
      (sum, cat) => sum + cat.categoryInventoryValue,
      0
    );
    const totalInventoryProfit = stockStatus.reduce(
      (sum, cat) => sum + (cat.categoryInventoryProfit || 0),
      0
    );
    const totalParts = stockStatus.reduce(
      (sum, cat) => sum + cat.totalParts,
      0
    );
    const totalStock = stockStatus.reduce(
      (sum, cat) => sum + cat.totalStock,
      0
    );

    return NextResponse.json(
      {
        categories: stockStatus,
        totalInventoryValue,
        totalInventoryProfit,
        totalParts,
        totalStock,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Stock status report error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
