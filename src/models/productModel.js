const db = require('../config/database');

const createProduct = (product, callback) => {
    const { name, description, price, category, image_url } = product;
    const sql = `INSERT INTO products (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [name, description, price, category, image_url], function (err) {
        if (err) {
            return callback(err);
        }
        callback(null, { id: this.lastID, ...product });
    });
};

const getAllProducts = (callback) => {
    const sql = `SELECT * FROM products WHERE is_available = 1`;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return callback(err);
        }
        callback(null, rows);
    });
};

const deleteProduct = (productId, callback) => {
    const sql = `DELETE FROM products WHERE id = ?`;
    db.run(sql, [productId], function (err) {
        if (err) {
            return callback(err);
        }
        callback(null, { deleted: this.changes });
    });
};

const getAllProductsAdmin = (callback) => {
    const sql = `SELECT * FROM products`;
    db.all(sql, [], (err, rows) => {
        if (err) return callback(err);
        callback(null, rows);
    });
};

const updateAvailability = (productId, isAvailable, callback) => {
    const sql = `UPDATE products SET is_available = ? WHERE id = ?`;
    db.run(sql, [isAvailable, productId], function (err) {
        if (err) return callback(err);
        callback(null, { changes: this.changes });
    });
};

module.exports = {
    createProduct,
    getAllProducts,
    deleteProduct,
    getAllProductsAdmin,
    updateAvailability
};
