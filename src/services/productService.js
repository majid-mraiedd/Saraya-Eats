const Product = require('../models/productModel');

const getAllProducts = (callback) => {
    Product.getAllProducts(callback);
};

const createProduct = (productData, callback) => {
    // Simple validation
    if (!productData.name || !productData.price) {
        return callback(new Error("Name and price are required"));
    }
    Product.createProduct(productData, callback);
};

const deleteProduct = (productId, callback) => {
    Product.deleteProduct(productId, callback);
};

const getAllProductsAdmin = (callback) => {
    Product.getAllProductsAdmin(callback);
};

const updateAvailability = (productId, isAvailable, callback) => {
    Product.updateAvailability(productId, isAvailable, callback);
};

module.exports = {
    getAllProducts,
    createProduct,
    deleteProduct,
    getAllProductsAdmin,
    updateAvailability
};