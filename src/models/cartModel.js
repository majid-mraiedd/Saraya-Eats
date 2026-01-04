const db = require('../config/database');

const getCartByUserId = (userId, callback) => {
    const sql = `SELECT * FROM carts WHERE user_id = ?`;
    db.get(sql, [userId], (err, row) => {
        callback(err, row);
    });
};

const createCart = (userId, callback) => {
    const sql = `INSERT INTO carts (user_id) VALUES (?)`;
    db.run(sql, [userId], function (err) {
        callback(err, { id: this.lastID, user_id: userId });
    });
};

const addItemToCart = (cartId, productId, quantity, selectedVariant, callback) => {
    // Check if item already exists in cart with the SAME variant
    const checkSql = `SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? AND (selected_variant = ? OR (selected_variant IS NULL AND ? IS NULL))`;
    db.get(checkSql, [cartId, productId, selectedVariant, selectedVariant], (err, row) => {
        if (err) return callback(err);

        if (row) {
            // Update quantity
            const updateSql = `UPDATE cart_items SET quantity = quantity + ? WHERE id = ?`;
            db.run(updateSql, [quantity, row.id], function (err) {
                callback(err, { id: row.id, cart_id: cartId, product_id: productId, quantity: row.quantity + quantity, selected_variant: selectedVariant });
            });
        } else {
            // Insert new item
            const insertSql = `INSERT INTO cart_items (cart_id, product_id, quantity, selected_variant) VALUES (?, ?, ?, ?)`;
            db.run(insertSql, [cartId, productId, quantity, selectedVariant], function (err) {
                callback(err, { id: this.lastID, cart_id: cartId, product_id: productId, quantity, selected_variant: selectedVariant });
            });
        }
    });
};

const getCartItems = (cartId, callback) => {
    const sql = `
        SELECT ci.id, ci.product_id, ci.quantity, ci.selected_variant, p.name, p.price, p.image_url, (ci.quantity * p.price) as total
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.cart_id = ?
    `;
    db.all(sql, [cartId], (err, rows) => {
        callback(err, rows);
    });
};

const removeItem = (cartItemId, callback) => {
    const sql = `DELETE FROM cart_items WHERE id = ?`;
    db.run(sql, [cartItemId], function (err) {
        callback(err, this.changes);
    });
};

const updateItemQuantity = (cartItemId, quantity, callback) => {
    const sql = `UPDATE cart_items SET quantity = ? WHERE id = ?`;
    db.run(sql, [quantity, cartItemId], function (err) {
        callback(err, this.changes);
    });
};

const clearCart = (cartId, callback) => {
    const sql = `DELETE FROM cart_items WHERE cart_id = ?`;
    db.run(sql, [cartId], function (err) {
        callback(err, this.changes);
    });
};

module.exports = {
    getCartByUserId,
    createCart,
    addItemToCart,
    getCartItems,
    removeItem,
    updateItemQuantity,
    clearCart
};
