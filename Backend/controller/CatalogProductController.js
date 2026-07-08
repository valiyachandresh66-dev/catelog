import CatalogProduct from '../Model/CatalogProductModel.js';

export const getCatalogProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const search = req.query.search || '';
    const surface = req.query.surface || '';
    const category = req.query.category || '';
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (surface) filter.surface_type = { $in: [surface] };
    if (category) filter['category.name'] = { $regex: category, $options: 'i' };

    const [products, total] = await Promise.all([
      CatalogProduct.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
      CatalogProduct.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      products,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCatalogProductById = async (req, res) => {
  try {
    const product = await CatalogProduct.findOne({ id: parseInt(req.params.id) });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    return res.status(200).json({ success: true, product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
