/**
 * SparePart Model
 * 
 * Represents spare parts in inventory. Includes pricing,
 * stock tracking, and a virtual field for low stock alerts.
 */

import mongoose from 'mongoose';

const sparePartSchema = new mongoose.Schema(
  {
    partNumber: {
      type: String,
      required: [true, 'Part number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Part name is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      // e.g., Brakes, Engine, Electrical, Suspension, Transmission, Body, Filters, Lighting
    },
    compatibleVehicle: {
      type: String,
      default: '',
    },
    brand: {
      type: String,
      default: '',
    },
    costPrice: {
      type: Number,
      required: [true, 'Cost price is required'],
      min: [0, 'Cost price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    profitPrice: {
      type: Number,
      default: 0,
    },
    stockQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock quantity cannot be negative'],
    },
    reorderLevel: {
      type: Number,
      default: 5,
    },
    supplierName: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    // Enable virtuals in JSON and Object output
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Virtual field: returns true when stock is at or below reorder level.
 */
sparePartSchema.virtual('isLowStock').get(function () {
  return this.stockQuantity <= this.reorderLevel;
});

/**
 * Virtual field: returns profit (sellingPrice - costPrice)
 */
sparePartSchema.virtual('profit').get(function () {
  return Number(((this.sellingPrice || 0) - (this.costPrice || 0)).toFixed(2));
});

const SparePart =
  mongoose.models.SparePart || mongoose.model('SparePart', sparePartSchema);

export default SparePart;
