/** @format */

// routes/products.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/productController");

// Create product
router.post("/", controller.createProduct);

// List / search products
router.get("/", controller.getProducts);

// Get single product by id (mongo _id or numeric id)
router.get("/:id", controller.getProductById);

// Update product (partial)
router.put("/:id", controller.updateProduct);

// Delete product
router.delete("/:id", controller.deleteProduct);

module.exports = router;
