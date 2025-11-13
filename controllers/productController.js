/** @format */

// controllers/productController.js
const Product = require("../models/Product");

/**
 * Create product
 * - Accept any payload fields, save what's provided.
 */
exports.createProduct = async (req, res) => {
  try {
    const payload = req.body || {};
    const product = new Product(payload);
    await product.save();
    return res.status(201).json({ success: true, data: product });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: err.message || "Server error" });
  }
};

/**
 * Get all products with optional query params:
 * - ?limit=10&page=1
 * - ?search=keyword (text search)
 * - ?category=beauty (filter)
 * - ?sort=price:asc or price:desc
 */
exports.getProducts = async (req, res) => {
  try {
    const { limit = 20, page = 1, search, category, sort } = req.query;
    const query = {};

    if (search) {
      // text search
      query.$text = { $search: search };
    }

    if (category) {
      query.category = category;
    }

    const qLimit = Math.max(1, parseInt(limit, 10));
    const qPage = Math.max(1, parseInt(page, 10));
    const skip = (qPage - 1) * qLimit;

    let mongoQuery = Product.find(query).skip(skip).limit(qLimit);

    if (sort) {
      // sort example: sort=price:asc or sort=rating:desc
      const [field, dir] = sort.split(":");
      const sortDir = dir === "desc" ? -1 : 1;
      mongoQuery = mongoQuery.sort({ [field]: sortDir });
    }

    const docs = await mongoQuery.exec();
    const total = await Product.countDocuments(query);

    return res.json({
      success: true,
      data: docs,
      meta: {
        total,
        page: qPage,
        limit: qLimit,
        pages: Math.ceil(total / qLimit),
      },
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: err.message || "Server error" });
  }
};

/**
 * Get single product by Mongo _id or by 'id' field (numeric) — checks both.
 */
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find product by id field (not _id)
    const product = await Product.findOne({ id: Number(id) });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product with id ${id} not found.`,
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching product.",
      error: error.message,
    });
  }
};

/**
 * Update product (partial update)
 * - Accepts partial payload and merges (using findByIdAndUpdate)
 */
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body || {};

    let product = null;
    const isObjectId = id && id.match(/^[0-9a-fA-F]{24}$/);
    if (isObjectId) {
      product = await Product.findByIdAndUpdate(
        id,
        { $set: payload },
        { new: true, runValidators: false }
      );
    }

    if (!product) {
      product = await Product.findOneAndUpdate(
        { id: isNaN(Number(id)) ? id : Number(id) },
        { $set: payload },
        { new: true, upsert: false, runValidators: false }
      );
    }

    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });

    return res.json({ success: true, data: product });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: err.message || "Server error" });
  }
};

/**
 * Delete product by mongo _id or by numeric 'id' field
 */
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;
    const isObjectId = id && id.match(/^[0-9a-fA-F]{24}$/);
    if (isObjectId) {
      product = await Product.findByIdAndDelete(id);
    }
    if (!product) {
      product = await Product.findOneAndDelete({
        id: isNaN(Number(id)) ? id : Number(id),
      });
    }
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });

    return res.json({
      success: true,
      message: "Product deleted",
      data: product,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: err.message || "Server error" });
  }
};
