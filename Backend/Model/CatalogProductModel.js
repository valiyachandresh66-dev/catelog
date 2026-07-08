import mongoose from 'mongoose';

const catalogProductSchema = new mongoose.Schema(
  {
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
  },
  { timestamps: true }
);

const CatalogProduct = mongoose.model('CatalogProduct', catalogProductSchema);
export default CatalogProduct;
