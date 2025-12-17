const db = require('./config/database');
const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'models', 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

db.exec(schema, (err) => {
    if (err) {
        console.error('Error initializing database:', err.message);
    } else {
        console.log('Database initialized successfully.');
    }
    db.close();
});
