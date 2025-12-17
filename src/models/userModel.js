const db = require('../config/database');

const createUser = (user, callback) => {
    const { username, password, email } = user;
    const sql = `INSERT INTO users (username, password, email) VALUES (?, ?, ?)`;
    db.run(sql, [username, password, email], function (err) {
        callback(err, { id: this.lastID, ...user });
    });
};

const findUserByEmail = (email, callback) => {
    const sql = `SELECT * FROM users WHERE email = ?`;
    db.get(sql, [email], (err, row) => {
        callback(err, row);
    });
};

const findUserById = (id, callback) => {
    const sql = `SELECT id, username, email, role, created_at FROM users WHERE id = ?`;
    db.get(sql, [id], (err, row) => {
        callback(err, row);
    });
};

const updateUser = (id, userData, callback) => {
    const { username, email, password } = userData;
    let sql = `UPDATE users SET username = ?, email = ?`;
    let params = [username, email];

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

module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
    updateUser
};
