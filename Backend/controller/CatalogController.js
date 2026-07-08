import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { fileURLToPath } from 'url';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import sharp from 'sharp';
import Catalog from '../Model/CatalogModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CDN_BASE = 'https://cdn.tilesview.ai/assets/';
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads', 'catalogs');
const SOURCE_PRESETS = path.join(__dirname, '../../MERN_THREEJS_TASK/Catalog-Generation/presets');

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function fetchBuffer(url) {
  return new Promise((resolve) => {
    const proto = url.startsWith('https') ? https : http;
    const req = proto.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/webp,image/jpeg,image/png,image/*,*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://tilesview.ai/',
      },
      timeout: 15000,
    }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return fetchBuffer(res.headers.location).then(resolve);
      }
      if (res.statusCode !== 200) {
        res.resume();
        return resolve(null);
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', () => resolve(null));
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
  });
}

async function embedImage(pdfDoc, buffer) {
  if (!buffer || buffer.length < 4) return null;
  try {
    // Convert any image (including WEBP) to JPEG using sharp
    const jpgBuffer = await sharp(buffer)
      .flatten({ background: { r: 255, g: 255, b: 255 } }) // Handle transparent PNGs
      .jpeg({ quality: 85 })
      .toBuffer();
    return await pdfDoc.embedJpg(jpgBuffer);
  } catch (error) {
    console.error('Image embed error:', error.message);
    return null;
  }
}

function findPresetFile(filename) {
  if (!filename) return null;
  const searchFolders = ['public_brochure', 'public_index', 'public_divider', 'public_dynamic'];
  for (const folder of searchFolders) {
    const p = path.join(SOURCE_PRESETS, folder, filename);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function addPresetPage(pdfDoc, filename) {
  const filePath = findPresetFile(filename);
  if (!filePath) return;

  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.pdf') {
    try {
      const bytes = fs.readFileSync(filePath);
      const doc = await PDFDocument.load(bytes);
      const pages = await pdfDoc.copyPages(doc, doc.getPageIndices());
      pages.forEach(p => pdfDoc.addPage(p));
    } catch (_) {}
    return;
  }

  const buffer = fs.readFileSync(filePath);
  const image = await embedImage(pdfDoc, buffer);
  if (!image) return;

  const page = pdfDoc.addPage([595, 842]);
  const { width, height } = page.getSize();
  const dims = image.scaleToFit(width, height);
  page.drawImage(image, {
    x: (width - dims.width) / 2,
    y: (height - dims.height) / 2,
    width: dims.width,
    height: dims.height,
  });
}

function drawRoundRect(page, x, y, w, h, color) {
  page.drawRectangle({ x, y, width: w, height: h, color });
}

async function buildProductPage(pdfDoc, product, fonts, pageIndex, totalPages) {
  const page = pdfDoc.addPage([595, 842]);
  const W = 595;
  const H = 842;
  const { regular, bold } = fonts;

  const darkBlue = rgb(0.05, 0.08, 0.18);
  const accentBlue = rgb(0.18, 0.42, 0.92);
  const lightBg = rgb(0.97, 0.97, 0.99);
  const midGray = rgb(0.88, 0.88, 0.93);
  const white = rgb(1, 1, 1);
  const textDark = rgb(0.1, 0.1, 0.2);
  const textMid = rgb(0.4, 0.4, 0.55);

  drawRoundRect(page, 0, 0, W, H, lightBg);
  drawRoundRect(page, 0, H - 75, W, 75, darkBlue);
  drawRoundRect(page, 0, H - 75, 4, 75, accentBlue);

  page.drawText('CATALOGAI', {
    x: 20, y: H - 22,
    size: 7, font: bold,
    color: accentBlue,
  });

  const productName = (product.name || 'Product').toUpperCase();
  page.drawText(productName.length > 40 ? productName.substring(0, 40) + '…' : productName, {
    x: 20, y: H - 50,
    size: 15, font: bold,
    color: white,
    maxWidth: W - 150,
  });

  const cat = product.category?.[0];
  if (cat?.name) {
    page.drawText(cat.name, {
      x: 20, y: H - 66,
      size: 8, font: regular,
      color: rgb(0.55, 0.70, 0.95),
    });
  }

  page.drawText(`${pageIndex} / ${totalPages}`, {
    x: W - 60, y: H - 44,
    size: 9, font: regular,
    color: rgb(0.5, 0.65, 0.9),
  });

  const imgX = 20;
  const imgY = H - 430;
  const imgW = W - 40;
  const imgH = 330;

  drawRoundRect(page, imgX, imgY, imgW, imgH, midGray);

  const imgPath = product.full_path || product.images?.[0];
  let imageLoaded = false;

  if (imgPath) {
    const cdnUrl = `${CDN_BASE}${imgPath}`;
    const buffer = await fetchBuffer(cdnUrl);
    if (buffer) {
      const image = await embedImage(pdfDoc, buffer);
      if (image) {
        const dims = image.scaleToFit(imgW, imgH);
        page.drawImage(image, {
          x: imgX + (imgW - dims.width) / 2,
          y: imgY + (imgH - dims.height) / 2,
          width: dims.width,
          height: dims.height,
        });
        imageLoaded = true;
      }
    }
  }

  if (!imageLoaded) {
    drawRoundRect(page, imgX, imgY, imgW, imgH, rgb(0.85, 0.85, 0.92));
    page.drawText('No Image', {
      x: imgX + imgW / 2 - 25,
      y: imgY + imgH / 2,
      size: 14, font: regular,
      color: rgb(0.6, 0.6, 0.7),
    });
  }

  let yPos = imgY - 32;

  drawRoundRect(page, 20, yPos - 1, W - 40, 1, rgb(0.8, 0.8, 0.88));

  page.drawText('PRODUCT DETAILS', {
    x: 20, y: yPos - 18,
    size: 7, font: bold,
    color: accentBlue,
  });

  yPos -= 40;

  const surfaces = (product.surface_type || []).map(s => s === '0' ? 'Glossy' : 'Matt').join(' & ');
  const sizeStr = cat ? `${cat.size_width} × ${cat.size_height} mm` : 'N/A';

  const details = [
    { label: 'Name', value: product.name || 'N/A' },
    { label: 'Surface', value: surfaces || 'N/A' },
    { label: 'Category', value: cat?.name || 'N/A' },
    { label: 'Dimensions', value: sizeStr },
    ...(product.sku ? [{ label: 'SKU', value: product.sku }] : []),
  ];

  details.forEach((row, idx) => {
    const rowY = yPos - idx * 26;
    const rowBg = idx % 2 === 0 ? rgb(0.93, 0.93, 0.97) : lightBg;
    drawRoundRect(page, 20, rowY - 8, W - 40, 22, rowBg);
    page.drawText(row.label, { x: 28, y: rowY + 5, size: 8, font: bold, color: textMid });
    page.drawText(String(row.value).substring(0, 60), { x: 160, y: rowY + 5, size: 8, font: regular, color: textDark, maxWidth: W - 180 });
  });

  drawRoundRect(page, 0, 0, W, 26, darkBlue);
  page.drawText('Generated by CatalogAI', {
    x: 20, y: 8,
    size: 7, font: regular,
    color: rgb(0.4, 0.55, 0.85),
  });
  page.drawText(new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), {
    x: W - 100, y: 8,
    size: 7, font: regular,
    color: rgb(0.4, 0.55, 0.85),
  });
}

async function buildCoverPage(pdfDoc, fonts, title, subtitle) {
  const page = pdfDoc.addPage([595, 842]);
  const W = 595;
  const H = 842;
  const { regular, bold } = fonts;

  drawRoundRect(page, 0, 0, W, H, rgb(0.04, 0.06, 0.14));
  drawRoundRect(page, 0, 0, W, H * 0.45, rgb(0.06, 0.1, 0.22));
  drawRoundRect(page, 50, H * 0.52 + 18, 60, 3, rgb(0.18, 0.42, 0.92));

  page.drawText('CATALOGAI', {
    x: 50, y: H - 50,
    size: 9, font: bold,
    color: rgb(0.18, 0.42, 0.92),
  });

  const titleLines = title.toUpperCase().match(/.{1,22}/g) || [title.toUpperCase()];
  titleLines.forEach((line, i) => {
    page.drawText(line, {
      x: 50,
      y: H * 0.52 + (titleLines.length - i) * 38,
      size: 34, font: bold,
      color: rgb(1, 1, 1),
    });
  });

  if (subtitle) {
    page.drawText(subtitle, {
      x: 50, y: H * 0.52 - 16,
      size: 13, font: regular,
      color: rgb(0.55, 0.68, 0.92),
      maxWidth: W - 100,
    });
  }

  page.drawText('www.catalogai.com', {
    x: 50, y: 40,
    size: 9, font: regular,
    color: rgb(0.3, 0.45, 0.75),
  });
}

async function buildPdf(name, products, selectedPresets) {
  const pdfDoc = await PDFDocument.create();
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fonts = { regular, bold };

  if (selectedPresets?.startingBrochure?.filename) {
    await addPresetPage(pdfDoc, selectedPresets.startingBrochure.filename);
  }

  if (selectedPresets?.indexPage?.filename) {
    await addPresetPage(pdfDoc, selectedPresets.indexPage.filename);
  }

  if (selectedPresets?.collectionSeparator?.filename) {
    await addPresetPage(pdfDoc, selectedPresets.collectionSeparator.filename);
  }

  const sorted = [...products].sort((a, b) => (a.order || 0) - (b.order || 0));
  for (let i = 0; i < sorted.length; i++) {
    await buildProductPage(pdfDoc, sorted[i], fonts, i + 1, sorted.length);
  }

  if (selectedPresets?.endingBrochure?.filename) {
    await addPresetPage(pdfDoc, selectedPresets.endingBrochure.filename);
  }

  return pdfDoc;
}

export const generateCatalog = async (req, res) => {
  try {
    const { name, products, selectedPresets } = req.body;
    const userId = req.user?.id;

    if (!name) return res.status(400).json({ success: false, message: 'Catalog name is required' });
    if (!products?.length) return res.status(400).json({ success: false, message: 'At least one product is required' });

    const pdfDoc = await buildPdf(name, products, selectedPresets);
    const pdfBytes = await pdfDoc.save();
    const filename = `catalog_${Date.now()}.pdf`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), pdfBytes);

    const pdfUrl = `/uploads/catalogs/${filename}`;
    const catalog = await Catalog.create({
      name, userId, products, selectedPresets,
      pdfUrl, thumbnailUrl: pdfUrl,
      pageCount: pdfDoc.getPageCount(),
      status: 'generated',
    });

    return res.status(201).json({ success: true, catalog, pdfUrl, pageCount: catalog.pageCount });
  } catch (error) {
    console.error('generateCatalog:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCatalogs = async (req, res) => {
  try {
    const userId = req.user?.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;
    const filter = { userId };
    if (search) filter.name = { $regex: search, $options: 'i' };

    const [catalogs, total] = await Promise.all([
      Catalog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Catalog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      catalogs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCatalogById = async (req, res) => {
  try {
    const catalog = await Catalog.findOne({ _id: req.params.id, userId: req.user?.id });
    if (!catalog) return res.status(404).json({ success: false, message: 'Catalog not found' });
    return res.status(200).json({ success: true, catalog });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCatalog = async (req, res) => {
  try {
    const { name, products, selectedPresets } = req.body;
    const { id } = req.params;
    const userId = req.user?.id;

    const existing = await Catalog.findOne({ _id: id, userId });
    if (!existing) return res.status(404).json({ success: false, message: 'Catalog not found' });

    if (existing.pdfUrl) {
      const oldPath = path.join(__dirname, '..', existing.pdfUrl);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const pdfDoc = await buildPdf(name, products || [], selectedPresets);
    const pdfBytes = await pdfDoc.save();
    const filename = `catalog_${Date.now()}.pdf`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), pdfBytes);

    const pdfUrl = `/uploads/catalogs/${filename}`;
    const updated = await Catalog.findByIdAndUpdate(
      id,
      { name, products, selectedPresets, pdfUrl, thumbnailUrl: pdfUrl, pageCount: pdfDoc.getPageCount(), status: 'generated' },
      { new: true }
    );

    return res.status(200).json({ success: true, catalog: updated, pdfUrl, pageCount: updated.pageCount });
  } catch (error) {
    console.error('updateCatalog:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCatalog = async (req, res) => {
  try {
    const catalog = await Catalog.findOne({ _id: req.params.id, userId: req.user?.id });
    if (!catalog) return res.status(404).json({ success: false, message: 'Catalog not found' });

    if (catalog.pdfUrl) {
      const filePath = path.join(__dirname, '..', catalog.pdfUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await Catalog.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Catalog deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const downloadCatalog = async (req, res) => {
  try {
    const catalog = await Catalog.findOne({ _id: req.params.id, userId: req.user?.id });
    if (!catalog?.pdfUrl) return res.status(404).json({ success: false, message: 'Catalog not found' });

    const filePath = path.join(__dirname, '..', catalog.pdfUrl);
    if (!fs.existsSync(filePath)) return res.status(404).json({ success: false, message: 'PDF not found on server' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${catalog.name.replace(/\s+/g, '_')}.pdf"`);
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
