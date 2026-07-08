import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUPPORTED_TYPES = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.svg'];

const SOURCE_PRESETS_DIR = path.join(__dirname, '../../MERN_THREEJS_TASK/Catalog-Generation/presets');

const CATEGORY_MAP = [
  { categoryKey: 'startingBrochure', sourceFolders: ['public_brochure'] },
  { categoryKey: 'endingBrochure', sourceFolders: ['public_brochure'] },
  { categoryKey: 'indexPage', sourceFolders: ['public_index'] },
  { categoryKey: 'collectionSeparator', sourceFolders: ['public_divider', 'public_dynamic'] },
];

function scanFolder(folderPath, categoryKey, urlFolder) {
  if (!fs.existsSync(folderPath)) return [];
  return fs.readdirSync(folderPath)
    .filter(file => SUPPORTED_TYPES.includes(path.extname(file).toLowerCase()))
    .map((file, index) => {
      const ext = path.extname(file).toLowerCase();
      return {
        id: `${categoryKey}-${urlFolder}-${index + 1}`,
        filename: file,
        category: categoryKey,
        folderName: urlFolder,
        fileType: ext.replace('.', ''),
        previewUrl: `/source-presets/${urlFolder}/${encodeURIComponent(file)}`,
        label: path.basename(file, ext),
      };
    });
}

export const getPresets = async (req, res) => {
  try {
    const result = {};
    for (const cat of CATEGORY_MAP) {
      let files = [];
      for (const sourceFolder of cat.sourceFolders) {
        const found = scanFolder(path.join(SOURCE_PRESETS_DIR, sourceFolder), cat.categoryKey, sourceFolder);
        files = files.concat(found);
      }
      result[cat.categoryKey] = files.map((f, i) => ({ ...f, id: `${cat.categoryKey}-${i + 1}` }));
    }
    return res.status(200).json({ success: true, presets: result });
  } catch (error) {
    console.error('getPresets:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
