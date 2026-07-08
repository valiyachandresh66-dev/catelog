import Category from '../Model/CategoryModel.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error('getCategories:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
