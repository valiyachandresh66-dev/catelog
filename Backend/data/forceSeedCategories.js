import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load env
dotenv.config({ path: '../.env' });

import Category from '../Model/CategoryModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedCategories() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/catalogai');
    console.log('✅ Connected to MongoDB');

    const dataPath = path.join(__dirname, '../../MERN_THREEJS_TASK/Catalog-Generation/productData.json');
    const productData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

    const uniqueCats = new Map();
    
    productData.forEach(p => {
      if (p.category && p.category.length > 0) {
        p.category.forEach(c => {
          uniqueCats.set(c.id, {
            id: c.id,
            name: c.name,
            size_width: c.size_width,
            size_height: c.size_height
          });
        });
      }
    });

    const catArray = Array.from(uniqueCats.values());
    console.log(`Found ${catArray.length} unique categories. Inserting...`);

    // Clear existing to avoid duplicates
    await Category.deleteMany({});
    
    // Insert
    await Category.insertMany(catArray);
    
    // Create a separate JSON file for them as well
    const catJsonPath = path.join(__dirname, '../../MERN_THREEJS_TASK/Catalog-Generation/categoryData.json');
    fs.writeFileSync(catJsonPath, JSON.stringify(catArray, null, 2));

    console.log('✅ Successfully added category data into its own Model (Database)!');
    console.log('✅ Also created a categoryData.json file backup!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
}

seedCategories();
