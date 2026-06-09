/**
 * StockTransaction Model
 * 
 * Records all stock changes (stock-in and adjustments) for audit
 * trail and inventory history tracking.
 */

import mongoose from 'mongoose';

const stockTransactionSchema = new mongoose.Schema(
  {
    partId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SparePart',
      required: [true, 'Part ID is required'],
    },
    type: {
      type: String,
      enum: ['stock_in', 'adjustment'],
      required: [true, 'Transaction type is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      // Can be negative for adjustments (e.g., damage write-offs)
    },
    previousStock: {
      type: Number,
      required: [true, 'Previous stock level is required'],
    },
    newStock: {
      type: Number,
      required: [true, 'New stock level is required'],
    },
    reason: {
      type: String,
      default: '',
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Performed by user is required'],
    },
  },
  {
    timestamps: true,
  }
);

const StockTransaction =
  mongoose.models.StockTransaction ||
  mongoose.model('StockTransaction', stockTransactionSchema);

export default StockTransaction;
