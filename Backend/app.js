import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

import userrouter from './Router/UserRouter.js';
import productrouter from './Router/ProductRouter.js';
import catalogRouter from './Router/CatalogRouter.js';
import catalogProductRouter from './Router/CatalogProductRouter.js';
import presetRouter from './Router/PresetRouter.js';
import categoryRouter from './Router/CategoryRouter.js';

import CatalogProduct from './Model/CatalogProductModel.js';
import Category from './Model/CategoryModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/presets', express.static(path.join(__dirname, 'presets')));
app.use('/source-presets', express.static(path.join(__dirname, '../MERN_THREEJS_TASK/Catalog-Generation/presets')));

app.use('/api/v1/user', userrouter);
app.use('/api/v1/product', productrouter);
app.use('/api/v1/catalog', catalogRouter);
app.use('/api/v1/products', catalogProductRouter);
app.use('/api/v1/presets', presetRouter);
app.use('/api/v1/category', categoryRouter);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'CatalogAI Server Running', version: '1.0.0' });
});

app.get('/api/v1/health', async (req, res) => {
  try {
    const userCount = await (await import('./Model/Usermodel.js')).default.countDocuments();
    const productCount = await CatalogProduct.countDocuments();
    res.json({
      success: true,
      db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      users: userCount,
      products: productCount,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.url}` });
});

app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

async function seedCategories(dataPath) {
  const productData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const uniqueCats = new Map();
  productData.forEach(p => {
    (p.category || []).forEach(c => uniqueCats.set(c.id, c));
  });
  const catArray = Array.from(uniqueCats.values());
  if (catArray.length > 0) {
    await Category.insertMany(catArray);
    console.log(`Seeded ${catArray.length} categories`);
  }
}

async function ensurePresets() {
  const presetsDir = path.join(__dirname, 'presets');
  const folders = ['starting-brochure', 'ending-brochure', 'index-page', 'collection-separator'];

  if (!fs.existsSync(presetsDir)) fs.mkdirSync(presetsDir);

  let missing = false;
  folders.forEach(f => {
    const dir = path.join(presetsDir, f);
    if (!fs.existsSync(dir)) { fs.mkdirSync(dir); missing = true; }
    else if (fs.readdirSync(dir).length === 0) missing = true;
  });

  if (missing) {
    const svg = (text, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="32" font-weight="bold" fill="#fff">${text}</text></svg>`;
    fs.writeFileSync(path.join(presetsDir, 'starting-brochure', 'cover.svg'), svg('Starting Brochure', '#1e293b'));
    fs.writeFileSync(path.join(presetsDir, 'ending-brochure', 'back.svg'), svg('Ending Brochure', '#1e293b'));
    fs.writeFileSync(path.join(presetsDir, 'index-page', 'index.svg'), svg('Index Page', '#334155'));
    fs.writeFileSync(path.join(presetsDir, 'collection-separator', 'divider.svg'), svg('Collection Separator', '#475569'));
    console.log('Preset placeholders created');
  }
}

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log('Database connected');

    const count = await CatalogProduct.countDocuments();
    const dataPath = path.join(__dirname, '../MERN_THREEJS_TASK/Catalog-Generation/productData.json');

    if (count === 0 && fs.existsSync(dataPath)) {
      const productData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
      await CatalogProduct.insertMany(productData);
      console.log(`Seeded ${productData.length} products`);
    }

    const catCount = await Category.countDocuments();
    if (catCount === 0 && fs.existsSync(dataPath)) {
      await seedCategories(dataPath);
    }

    await ensurePresets();

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Startup error:', error.message);
    process.exit(1);
  }
}

startServer();