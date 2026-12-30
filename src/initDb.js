// Creates the tables, the starting menu and the first admin. Safe to run more than once.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('./config/database');

const read = (file) => fs.readFileSync(path.join(__dirname, 'models', file), 'utf8');
const exec = (sql) => new Promise((ok, fail) => db.exec(sql, (e) => (e ? fail(e) : ok())));
const get = (sql, args = []) => new Promise((ok, fail) => db.get(sql, args, (e, row) => (e ? fail(e) : ok(row))));
const run = (sql, args = []) => new Promise((ok, fail) => db.run(sql, args, (e) => (e ? fail(e) : ok())));

const setup = async () => {
    await exec(read('schema.sql'));

    const { n } = await get('SELECT COUNT(*) AS n FROM products');
    if (n === 0) await exec(read('seed.sql'));

    const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
        console.log('No admin created: set ADMIN_USERNAME and ADMIN_PASSWORD in .env first.');
    } else if (!(await get('SELECT id FROM users WHERE username = ?', [ADMIN_USERNAME]))) {
        const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
        await run("INSERT INTO users (username, password, role) VALUES (?, ?, 'admin')", [ADMIN_USERNAME, hash]);
        console.log('Admin account created.');
    }
    console.log('Database ready.');
};

setup()
    .catch((err) => {
        console.error('Setup failed:', err.message);
        process.exitCode = 1;
    })
    .finally(() => db.close());
