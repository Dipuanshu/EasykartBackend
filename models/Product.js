/** @format */

// models/Product.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * We define some core fields for convenience (id, title, price, category, images, meta, reviews etc.)
 * BUT we set strict: false so any fields coming in payload will also be saved.
 * This gives flexibility requested by the user.
 */

const ReviewSchema = new Schema(
  {
    rating: { type: Number },
    comment: { type: String },
    date: { type: Date },
    reviewerName: { type: String },
    reviewerEmail: { type: String },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    id: { type: Number, index: true, unique: false }, // not using as _id, optional
    title: { type: String },
    description: { type: String },
    category: { type: String },
    price: { type: Number },
    discountPercentage: { type: Number },
    rating: { type: Number },
    stock: { type: Number },
    tags: [{ type: String }],
    brand: { type: String },
    sku: { type: String },
    weight: { type: Number },
    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
    },
    warrantyInformation: { type: String },
    shippingInformation: { type: String },
    availabilityStatus: { type: String },
    reviews: [ReviewSchema],
    returnPolicy: { type: String },
    minimumOrderQuantity: { type: Number },
    meta: { type: Schema.Types.Mixed }, // barcode, qrCode, createdAt, updatedAt etc
    images: [String],
    thumbnail: String,
  },
  {
    timestamps: true,
    strict: false, // allow saving extra fields that are not declared above
  }
);

// Add a text index on title/description for searching (optional)
ProductSchema.index({
  title: "text",
  description: "text",
  category: "text",
  brand: "text",
});

module.exports = mongoose.model("Product", ProductSchema);
