const db = require('../config/database');

const createUser = (user, callback) => {
    const { username, password, fullName } = user;
    const sql = `INSERT INTO users (username, password, full_name) VALUES (?, ?, ?)`;
    db.run(sql, [username, password, fullName], function (err) {
        callback(err, { id: this.lastID, username, fullName, role: 'student' });
    });
};

const findUserByUsername = (username, callback) => {
    const sql = `SELECT * FROM users WHERE username = ?`;
    db.get(sql, [username], (err, row) => {
        callback(err, row);
    });
};

const findUserByEmail = (email, callback) => {
    const sql = `SELECT * FROM users WHERE email = ?`;
    db.get(sql, [email], (err, row) => {
        callback(err, row);
    });
};

const findUserById = (id, callback) => {
    const sql = `SELECT id, username, full_name, role, created_at FROM users WHERE id = ?`;
    db.get(sql, [id], (err, row) => {
        callback(err, row);
    });
};

const updateUser = (id, userData, callback) => {
    const { username, password } = userData;
    let sql = `UPDATE users SET username = ?`;
    let params = [username];

    if (password) {
        sql += `, password = ?`;
        params.push(password);
    }

    sql += ` WHERE id = ?`;
    params.push(id);

    db.run(sql, params, function (err) {
        callback(err, this.changes);
    });
};

const getAllUsers = (callback) => {
    const sql = `SELECT id, username, full_name, role, created_at FROM users ORDER BY created_at DESC`;
    db.all(sql, [], (err, rows) => {
        callback(err, rows);
    });
};

const deleteUser = (id, callback) => {
    const sql = `DELETE FROM users WHERE id = ?`;
    db.run(sql, [id], function (err) {
        callback(err, this.changes);
    });
};

const updateUserRole = (id, role, callback) => {
    const sql = `UPDATE users SET role = ? WHERE id = ?`;
    db.run(sql, [role, id], function (err) {
        callback(err, this.changes);
    });
};

module.exports = {
    createUser,
    findUserByUsername,
    findUserByEmail,
    findUserById,
    updateUser,
    getAllUsers,
    deleteUser,
    updateUserRole
};
