const db = require('../config/database');

const getDashboardStats = (callback) => {
    const sql = `
        SELECT 
            (SELECT COUNT(*) FROM orders) as total_orders,
            (SELECT SUM(total_amount) FROM orders WHERE status = 'completed') as total_revenue,
            (SELECT COUNT(*) FROM users) as total_users,
            (SELECT COUNT(*) FROM products) as total_products
    `;
    db.get(sql, [], (err, row) => {
        callback(err, row);
    });
};

const getRevenueTrend = (callback) => {
    const sql = `
        SELECT 
            date(created_at) as date,
            SUM(total_amount) as revenue
        FROM orders
        WHERE status = 'completed'
        GROUP BY date(created_at)
        ORDER BY date(created_at) DESC
        LIMIT 7
    `;
    db.all(sql, [], (err, rows) => {
        callback(err, rows ? rows.reverse() : []);
    });
};

const getTopProducts = (callback) => {
    const sql = `
        SELECT 
            p.name,
            COUNT(oi.product_id) as sales_count
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.status = 'completed'
        GROUP BY p.name
        ORDER BY sales_count DESC
        LIMIT 5
    `;
    db.all(sql, [], (err, rows) => {
        callback(err, rows);
    });
};

module.exports = {
    getDashboardStats,
    getRevenueTrend,
    getTopProducts
};
