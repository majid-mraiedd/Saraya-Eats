const Product = require('../models/productModel');

// Business logic for fetching products
const listAvailableProducts = (callback) => {
    Product.getAllProducts((err, products) => {
        if (err) {
            return callback(err);
        }
        // You could add logic here to filter or format products if needed
        callback(null, products);
    });
};

// Business logic for adding a new product
const addProduct = (productData, callback) => {
    // Validation logic could go here (e.g., check if price is positive)
    if (!productData.name || !productData.price) {
        return callback(new Error("Product name and price are required."));
    }

    Product.createProduct(productData, (err, newProduct) => {
        if (err) {
            return callback(err);
        }
        callback(null, newProduct);
    });
};

module.exports = {
    listAvailableProducts,
    addProduct
};