import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRESETS_DIR = path.join(__dirname, '..', 'presets');

const CATEGORIES = [
  'starting-brochure',
  'ending-brochure',
  'index-page',
  'collection-separator',
];

// Ensure directories exist
if (!fs.existsSync(PRESETS_DIR)) {
  fs.mkdirSync(PRESETS_DIR);
}

CATEGORIES.forEach((cat) => {
  const catDir = path.join(PRESETS_DIR, cat);
  if (!fs.existsSync(catDir)) {
    fs.mkdirSync(catDir);
  }
});

const downloadImage = (url, filepath) => {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode === 200) {
        res.pipe(fs.createWriteStream(filepath))
           .on('error', reject)
           .once('close', () => resolve(filepath));
      } else {
        res.resume();
        reject(new Error(`Request Failed With Status Code: ${res.statusCode}`));
      }
    });
  });
};

const seedPresets = async () => {
  console.log('🌱 Seeding preset templates...');
  try {
    // Starting Brochure (Front cover)
    await downloadImage('https://placehold.co/600x800/1e293b/ffffff.png?text=Modern+Cover', path.join(PRESETS_DIR, 'starting-brochure', 'cover-modern.png'));
    await downloadImage('https://placehold.co/600x800/f8fafc/0f172a.png?text=Classic+Cover', path.join(PRESETS_DIR, 'starting-brochure', 'cover-classic.png'));

    // Ending Brochure (Back cover)
    await downloadImage('https://placehold.co/600x800/1e293b/ffffff.png?text=Back+Cover+1', path.join(PRESETS_DIR, 'ending-brochure', 'back-modern.png'));
    await downloadImage('https://placehold.co/600x800/f8fafc/0f172a.png?text=Back+Cover+2', path.join(PRESETS_DIR, 'ending-brochure', 'back-classic.png'));

    // Index Page
    await downloadImage('https://placehold.co/600x800/334155/ffffff.png?text=Index+Grid', path.join(PRESETS_DIR, 'index-page', 'index-grid.png'));
    await downloadImage('https://placehold.co/600x800/334155/ffffff.png?text=Index+List', path.join(PRESETS_DIR, 'index-page', 'index-list.png'));

    // Collection Separator
    await downloadImage('https://placehold.co/600x800/475569/ffffff.png?text=Section+Divider+A', path.join(PRESETS_DIR, 'collection-separator', 'divider-a.png'));
    await downloadImage('https://placehold.co/600x800/475569/ffffff.png?text=Section+Divider+B', path.join(PRESETS_DIR, 'collection-separator', 'divider-b.png'));

    console.log('✅ Presets successfully seeded! You can now view them in the generator.');
  } catch (error) {
    console.error('❌ Error seeding presets:', error);
  }
};

seedPresets();
