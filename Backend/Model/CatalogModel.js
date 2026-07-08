import mongoose from 'mongoose';

const catalogSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    products: [
      {
        id: { type: Number, required: true },
        name: { type: String, required: true },
        full_path: { type: String },
        sku: { type: String },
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
        order: { type: Number, default: 0 },
      },
    ],
    selectedPresets: {
      startingBrochure: {
        filename: { type: String },
        category: { type: String },
        filePath: { type: String },
        fileType: { type: String },
      },
      endingBrochure: {
        filename: { type: String },
        category: { type: String },
        filePath: { type: String },
        fileType: { type: String },
      },
      indexPage: {
        filename: { type: String },
        category: { type: String },
        filePath: { type: String },
        fileType: { type: String },
      },
      collectionSeparator: {
        filename: { type: String },
        category: { type: String },
        filePath: { type: String },
        fileType: { type: String },
      },
    },
    pdfUrl: { type: String },
    thumbnailUrl: { type: String },
    pageCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'generated', 'failed'],
      default: 'draft',
    },
  },
  { timestamps: true }
);

const Catalog = mongoose.model('Catalog', catalogSchema);
export default Catalog;
