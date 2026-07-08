/**
 * Seed Script - Seeds product data into MongoDB
 * Run from Backend folder: node data/seed.js
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from Backend folder
dotenv.config({ path: join(__dirname, '../.env') });

// Read product data from the source JSON file
const productDataPath = join(__dirname, '../../MERN_THREEJS_TASK/Catalog-Generation/productData.json');
const productData = JSON.parse(fs.readFileSync(productDataPath, 'utf8'));

const catalogProductSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  full_path: { type: String },
  sku: { type: String, default: '' },
  surface_type: [{ type: String }],
  category: [
    {
      id: { type: Number },
      name: { type: String },
      size_width: { type: String },
      size_height: { type: String },
    },
  ],
  images: [{ type: String }],
}, { timestamps: true });

const CatalogProduct = mongoose.model('CatalogProduct', catalogProductSchema);

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log('✅ Connected to MongoDB');

    await CatalogProduct.deleteMany({});
    console.log('🗑️  Cleared existing catalog products');

    await CatalogProduct.insertMany(productData);
    console.log(`✅ Seeded ${productData.length} products successfully!`);

    await mongoose.disconnect();
    console.log('Done! ✨');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
