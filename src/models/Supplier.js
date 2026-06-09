/**
 * Supplier Model
 * 
 * Represents parts suppliers with contact information.
 */

import mongoose from 'mongoose';

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Supplier name is required'],
    },
    contactPerson: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
    },
    email: {
      type: String,
      default: '',
      lowercase: true,
    },
    address: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Supplier =
  mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema);

export default Supplier;
