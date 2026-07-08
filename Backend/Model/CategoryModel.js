import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    size_width: { type: String },
    size_height: { type: String },
  },
  { timestamps: true }
);

const Category = mongoose.model('Category', categorySchema);
export default Category;
