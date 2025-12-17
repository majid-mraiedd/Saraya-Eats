const productService = require('../services/productService');

const getAllProducts = (req, res) => {
    productService.getAllProducts((err, products) => {
        if (err) {
            return res.status(500).json({ error: "Failed to fetch products" });
        }
        res.status(200).json(products);
    });
};

const createProduct = (req, res) => {
    // Since uploads is INSIDE public, the browser sees it starting from /uploads/
    const productData = {
        ...req.body,
        image_url: req.file ? `uploads/${req.file.filename}` : req.body.image_url
    };

    productService.createProduct(productData, (err, product) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.status(201).json(product);
    });
};

const deleteProduct = (req, res) => {
    const productId = req.params.id;
    productService.deleteProduct(productId, (err, result) => {
        if (err) {
            return res.status(500).json({ error: "Failed to delete product" });
        }
        res.status(200).json({ message: "Product deleted successfully" });
    });
};

const getAllProductsAdmin = (req, res) => {
    productService.getAllProductsAdmin((err, products) => {
        if (err) return res.status(500).json({ error: "Failed to fetch products" });
        res.status(200).json(products);
    });
};

const updateAvailability = (req, res) => {
    const productId = req.params.id;
    const { is_available } = req.body;

    productService.updateAvailability(productId, is_available, (err, result) => {
        if (err) return res.status(500).json({ error: "Failed to update availability" });
        res.status(200).json({ message: "Availability updated" });
    });
};

module.exports = {
    getAllProducts,
    createProduct,
    deleteProduct,
    getAllProductsAdmin,
    updateAvailability
};