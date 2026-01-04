const db = require('../config/database');

const createOrder = (userId, totalAmount, callback) => {
    const sql = `INSERT INTO orders (user_id, total_amount) VALUES (?, ?)`;
    db.run(sql, [userId, totalAmount], function (err) {
        if (err) return callback(err);
        callback(null, { id: this.lastID, user_id: userId, total_amount: totalAmount, status: 'pending' });
    });
};

const addOrderItem = (orderId, productId, quantity, price, selectedVariant, callback) => {
    const sql = `INSERT INTO order_items (order_id, product_id, quantity, price_at_time, selected_variant) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [orderId, productId, quantity, price, selectedVariant], function (err) {
        callback(err);
    });
};

const getOrdersByUserId = (userId, callback) => {
    const sql = `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`;
    db.all(sql, [userId], (err, rows) => {
        callback(err, rows);
    });
};

const getAllOrders = (callback) => {
    const sql = `
        SELECT o.*, u.username, u.full_name 
        FROM orders o 
        JOIN users u ON o.user_id = u.id 
        ORDER BY o.created_at DESC
    `;
    db.all(sql, [], (err, rows) => {
        callback(err, rows);
    });
};

const updateStatus = (orderId, status, callback) => {
    const sql = `UPDATE orders SET status = ? WHERE id = ?`;
    db.run(sql, [status, orderId], function (err) {
        callback(err, this.changes);
    });
};

const getOrderItems = (orderId, callback) => {
    const sql = `
        SELECT oi.*, p.name as product_name, p.description
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
    `;
    db.all(sql, [orderId], (err, rows) => {
        callback(err, rows);
    });
};

const getAllOrdersWithItems = (callback) => {
    const sql = `
        SELECT o.*, u.username, u.full_name 
        FROM orders o 
        JOIN users u ON o.user_id = u.id 
        ORDER BY o.created_at DESC
    `;
    db.all(sql, [], (err, orders) => {
        if (err) return callback(err);
        if (!orders || orders.length === 0) return callback(null, []);

        let ordersProcessed = 0;
        const ordersWithItems = [];

        orders.forEach((order, index) => {
            getOrderItems(order.id, (err, items) => {
                // We use the index to keep the correct order
                ordersWithItems[index] = {
                    ...order,
                    items: items || []
                };

                ordersProcessed++;
                if (ordersProcessed === orders.length) {
                    // Filter out any nulls just in case
                    callback(null, ordersWithItems.filter(o => o !== null));
                }
            });
        });
    });
};

const getUserActiveOrder = (userId, callback) => {
    const sql = `
        SELECT * FROM orders 
        WHERE user_id = ? 
        AND status IN ('pending', 'accepted', 'ready')
        ORDER BY created_at DESC
        LIMIT 1
    `;
    db.get(sql, [userId], (err, order) => {
        if (err) return callback(err);
        if (!order) return callback(null, null);

        getOrderItems(order.id, (err, items) => {
            if (err) return callback(err);
            callback(null, { ...order, items: items || [] });
        });
    });
};

const getOrderById = (orderId, callback) => {
    const sql = `SELECT * FROM orders WHERE id = ?`;
    db.get(sql, [orderId], (err, order) => {
        callback(err, order);
    });
};

module.exports = {
    createOrder,
    addOrderItem,
    getOrdersByUserId,
    getAllOrders,
    updateStatus,
    getOrderItems,
    getAllOrdersWithItems,
    getUserActiveOrder,
    getOrderById
};
