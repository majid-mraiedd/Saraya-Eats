const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'saraya_eats.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    console.log("--- USERS ---");
    db.all("SELECT id, username, role FROM users", (err, rows) => {
        if (err) console.error(err);
        else console.log(rows);

        console.log("\n--- ORDERS ---");
        db.all("SELECT * FROM orders", (err, rows) => {
            if (err) console.error(err);
            else console.log(rows);

            db.close(); // Ensure DB is closed
        });
    });
});
