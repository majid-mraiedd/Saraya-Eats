const db = require('../config/database');

const getAllCategories = (callback) => {
    const sql = `SELECT * FROM categories ORDER BY name ASC`;
    db.all(sql, [], (err, rows) => {
        if (err) return callback(err);
        callback(null, rows);
    });
};

const createCategory = (name, callback) => {
    const sql = `INSERT INTO categories (name) VALUES (?)`;
    db.run(sql, [name], function (err) {
        if (err) return callback(err);
        callback(null, { id: this.lastID, name });
    });
};

const deleteCategory = (id, callback) => {
    const sql = `DELETE FROM categories WHERE id = ?`;
    db.run(sql, [id], function (err) {
        if (err) return callback(err);
        callback(null, { changes: this.changes });
    });
};

// Seed initial categories if empty (optional but helpful)
const seedCategories = () => {
    const defaults = ['Food', 'Drink', 'Snack', 'Dessert'];
    defaults.forEach(cat => {
        createCategory(cat, (err) => {
            // ignore errors (like duplicates)
        });
    });
};

// Auto-seed on load? Maybe better in initDb or separate script. 
// For simplicity, let's just export methods.

module.exports = {
    getAllCategories,
    createCategory,
    deleteCategory
};
