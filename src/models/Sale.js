/**
 * Sale Model
 * 
 * Represents completed sales transactions with line items,
 * totals, payment info, and customer details. Includes a
 * static method to auto-generate sequential invoice numbers.
 */

import mongoose from 'mongoose';

const saleItemSchema = new mongoose.Schema(
  {
    partId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SparePart',
    },
    partNumber: {
      type: String,
    },
    name: {
      type: String,
    },
    quantity: {
      type: Number,
    },
    unitPrice: {
      type: Number,
    },
    total: {
      type: Number,
    },
  },
  { _id: false } // Don't create _id for subdocuments
);

const saleSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required'],
      unique: true,
    },
    items: [saleItemSchema],
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
    },
    discount: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card'],
      default: 'cash',
    },
    soldBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Sold by user is required'],
    },
    customerName: {
      type: String,
      default: '',
    },
    customerPhone: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Generate a unique invoice number in the format INV-YYYYMMDD-NNN.
 * NNN is the zero-padded count of today's sales + 1.
 * @returns {Promise<string>} Generated invoice number
 */
saleSchema.statics.generateInvoiceNumber = async function () {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  // Count today's sales to determine the next sequence number
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const todayCount = await this.countDocuments({
    createdAt: { $gte: startOfDay, $lt: endOfDay },
  });

  const sequence = String(todayCount + 1).padStart(3, '0');
  return `INV-${dateStr}-${sequence}`;
};

const Sale = mongoose.models.Sale || mongoose.model('Sale', saleSchema);

export default Sale;
