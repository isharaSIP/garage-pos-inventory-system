/**
 * Database Seed Script
 * 
 * Standalone Node.js script that populates the MongoDB database
 * with initial data: admin/staff users, sample spare parts, and suppliers.
 * 
 * Usage: node scripts/seed.js
 *    or: npm run seed
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ─── Configuration ──────────────────────────────────────────────────────────
const fs = require('fs');
const path = require('path');

let MONGODB_URI = 'mongodb+srv://isharapathumsenarath_db_user:MZtim2KYB5tYl4cK@cluster0.jdzdmhv.mongodb.net/?appName=Cluster0';
try {
  const envPath = path.join(__dirname, '../.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/^MONGODB_URI=(.+)$/m);
    if (match && match[1]) {
      MONGODB_URI = match[1].trim();
    }
  }
} catch (e) {
  console.warn('Could not read .env.local, using localhost database.');
}

// ─── Schema Definitions (inline to keep script standalone) ──────────────────

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
  },
  { timestamps: true }
);

const sparePartSchema = new mongoose.Schema(
  {
    partNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    compatibleVehicle: { type: String, default: '' },
    brand: { type: String, default: '' },
    costPrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    stockQuantity: { type: Number, required: true, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 5 },
    supplierName: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    contactPerson: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true },
    address: { type: String, default: '' },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);
const SparePart = mongoose.models.SparePart || mongoose.model('SparePart', sparePartSchema);
const Supplier = mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema);

// ─── Seed Data ──────────────────────────────────────────────────────────────

const users = [
  {
    name: 'Admin',
    email: 'admin@garage.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'Staff User',
    email: 'staff@garage.com',
    password: 'staff123',
    role: 'staff',
  },
];

const spareParts = [
  // Brakes
  {
    partNumber: 'BRK-001',
    name: 'Front Brake Pad Set',
    category: 'Brakes',
    compatibleVehicle: 'Toyota Corolla 2018-2023',
    brand: 'Brembo',
    costPrice: 2500,
    sellingPrice: 4000,
    stockQuantity: 25,
    reorderLevel: 5,
    supplierName: 'AutoParts Distributors',
    description: 'High-performance ceramic front brake pads',
  },
  {
    partNumber: 'BRK-002',
    name: 'Rear Brake Disc Rotor',
    category: 'Brakes',
    compatibleVehicle: 'Honda Civic 2019-2023',
    brand: 'Bosch',
    costPrice: 3200,
    sellingPrice: 5500,
    stockQuantity: 12,
    reorderLevel: 5,
    supplierName: 'AutoParts Distributors',
    description: 'Ventilated rear brake disc rotor',
  },
  // Engine
  {
    partNumber: 'ENG-001',
    name: 'Spark Plug Set (4pc)',
    category: 'Engine',
    compatibleVehicle: 'Universal',
    brand: 'NGK',
    costPrice: 1200,
    sellingPrice: 2000,
    stockQuantity: 50,
    reorderLevel: 10,
    supplierName: 'Engine Parts Co.',
    description: 'Iridium spark plugs for improved performance',
  },
  {
    partNumber: 'ENG-002',
    name: 'Timing Belt',
    category: 'Engine',
    compatibleVehicle: 'Toyota Vitz 2015-2020',
    brand: 'Gates',
    costPrice: 4500,
    sellingPrice: 7500,
    stockQuantity: 8,
    reorderLevel: 3,
    supplierName: 'Engine Parts Co.',
    description: 'OEM-spec timing belt with tensioner',
  },
  // Electrical
  {
    partNumber: 'ELC-001',
    name: 'Car Battery 12V 60Ah',
    category: 'Electrical',
    compatibleVehicle: 'Universal',
    brand: 'Exide',
    costPrice: 8000,
    sellingPrice: 12000,
    stockQuantity: 10,
    reorderLevel: 3,
    supplierName: 'Power Systems Ltd.',
    description: 'Maintenance-free lead-acid battery',
  },
  {
    partNumber: 'ELC-002',
    name: 'Alternator Assembly',
    category: 'Electrical',
    compatibleVehicle: 'Suzuki Alto 2016-2022',
    brand: 'Denso',
    costPrice: 15000,
    sellingPrice: 22000,
    stockQuantity: 4,
    reorderLevel: 2,
    supplierName: 'Power Systems Ltd.',
    description: 'Remanufactured alternator 80A output',
  },
  // Suspension
  {
    partNumber: 'SUS-001',
    name: 'Front Shock Absorber',
    category: 'Suspension',
    compatibleVehicle: 'Toyota Corolla 2018-2023',
    brand: 'KYB',
    costPrice: 5500,
    sellingPrice: 8500,
    stockQuantity: 15,
    reorderLevel: 4,
    supplierName: 'AutoParts Distributors',
    description: 'Gas-filled front shock absorber',
  },
  // Transmission
  {
    partNumber: 'TRN-001',
    name: 'Clutch Kit Complete',
    category: 'Transmission',
    compatibleVehicle: 'Honda Civic 2017-2022',
    brand: 'Valeo',
    costPrice: 12000,
    sellingPrice: 18500,
    stockQuantity: 6,
    reorderLevel: 2,
    supplierName: 'Engine Parts Co.',
    description: 'Complete clutch kit: disc, cover, bearing',
  },
  {
    partNumber: 'TRN-002',
    name: 'Transmission Oil ATF 4L',
    category: 'Transmission',
    compatibleVehicle: 'Universal',
    brand: 'Castrol',
    costPrice: 3000,
    sellingPrice: 4500,
    stockQuantity: 20,
    reorderLevel: 5,
    supplierName: 'Power Systems Ltd.',
    description: 'Automatic transmission fluid Dexron III',
  },
  // Body
  {
    partNumber: 'BDY-001',
    name: 'Side Mirror Assembly (Left)',
    category: 'Body',
    compatibleVehicle: 'Toyota Vitz 2015-2020',
    brand: 'Generic',
    costPrice: 3500,
    sellingPrice: 5500,
    stockQuantity: 7,
    reorderLevel: 3,
    supplierName: 'AutoParts Distributors',
    description: 'Electric adjustable side mirror with indicator',
  },
  // Filters
  {
    partNumber: 'FLT-001',
    name: 'Engine Oil Filter',
    category: 'Filters',
    compatibleVehicle: 'Universal',
    brand: 'Mann',
    costPrice: 400,
    sellingPrice: 800,
    stockQuantity: 60,
    reorderLevel: 15,
    supplierName: 'AutoParts Distributors',
    description: 'Premium spin-on oil filter',
  },
  {
    partNumber: 'FLT-002',
    name: 'Air Filter Element',
    category: 'Filters',
    compatibleVehicle: 'Honda Civic 2019-2023',
    brand: 'Bosch',
    costPrice: 600,
    sellingPrice: 1200,
    stockQuantity: 30,
    reorderLevel: 10,
    supplierName: 'AutoParts Distributors',
    description: 'High-flow panel air filter',
  },
  {
    partNumber: 'FLT-003',
    name: 'Cabin Air Filter',
    category: 'Filters',
    compatibleVehicle: 'Toyota Corolla 2018-2023',
    brand: 'Denso',
    costPrice: 500,
    sellingPrice: 1000,
    stockQuantity: 3,
    reorderLevel: 5,
    supplierName: 'Engine Parts Co.',
    description: 'Activated carbon cabin filter',
  },
  // Lighting
  {
    partNumber: 'LGT-001',
    name: 'Headlight Bulb H4 (Pair)',
    category: 'Lighting',
    compatibleVehicle: 'Universal',
    brand: 'Philips',
    costPrice: 800,
    sellingPrice: 1500,
    stockQuantity: 40,
    reorderLevel: 10,
    supplierName: 'Power Systems Ltd.',
    description: 'Halogen H4 60/55W bulbs',
  },
  {
    partNumber: 'LGT-002',
    name: 'Tail Light Assembly (Right)',
    category: 'Lighting',
    compatibleVehicle: 'Suzuki Alto 2016-2022',
    brand: 'Generic',
    costPrice: 2800,
    sellingPrice: 4500,
    stockQuantity: 5,
    reorderLevel: 2,
    supplierName: 'AutoParts Distributors',
    description: 'Complete tail light unit with bulbs',
  },
];

const suppliers = [
  {
    name: 'AutoParts Distributors',
    contactPerson: 'Rajesh Kumar',
    phone: '+94-77-1234567',
    email: 'sales@autoparts.com',
    address: '45 Industrial Zone, Main Street, Colombo 10',
  },
  {
    name: 'Engine Parts Co.',
    contactPerson: 'Samantha Perera',
    phone: '+94-77-9876543',
    email: 'orders@engineparts.lk',
    address: '12 Kandy Road, Kadawatha',
  },
  {
    name: 'Power Systems Ltd.',
    contactPerson: 'Nuwan Fernando',
    phone: '+94-77-5551234',
    email: 'info@powersystems.lk',
    address: '78 Galle Road, Moratuwa',
  },
];

// ─── Main Seed Function ────────────────────────────────────────────────────

async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // --- Seed Users ---
    console.log('👤 Seeding users...');
    await User.deleteMany({});
    for (const userData of users) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      await User.create({ ...userData, password: hashedPassword });
      console.log(`   ✅ Created ${userData.role}: ${userData.email} (password: ${userData.password})`);
    }
    console.log('');

    // --- Seed Spare Parts ---
    console.log('🔧 Seeding spare parts...');
    await SparePart.deleteMany({});
    for (const part of spareParts) {
      await SparePart.create(part);
      console.log(`   ✅ Created part: ${part.partNumber} - ${part.name}`);
    }
    console.log('');

    // --- Seed Suppliers ---
    console.log('🏭 Seeding suppliers...');
    await Supplier.deleteMany({});
    for (const supplier of suppliers) {
      await Supplier.create(supplier);
      console.log(`   ✅ Created supplier: ${supplier.name}`);
    }
    console.log('');

    console.log('═══════════════════════════════════════════');
    console.log('  🎉 Database seeded successfully!');
    console.log('═══════════════════════════════════════════');
    console.log('');
    console.log('  Login credentials:');
    console.log('  Admin: admin@garage.com / admin123');
    console.log('  Staff: staff@garage.com / staff123');
    console.log('');
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

seed();
