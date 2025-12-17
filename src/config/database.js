const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

let dbPath;

if (process.env.NODE_ENV === 'production') {
  // Render Persistent Disk path
  const dataDir = '/var/lib/data';
  if (!fs.existsSync(dataDir)) {
    // Fallback for safety, though Render should have it mounted
    dbPath = path.join(__dirname, '..', '..', 'saraya_eats.db');
  } else {
    dbPath = path.join(dataDir, 'saraya_eats.db');
  }
} else {
  // Local development path
  dbPath = path.join(__dirname, '..', '..', 'saraya_eats.db');
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database ' + dbPath + ': ' + err.message);
  } else {
    console.log('Connected to the SQLite database at: ' + dbPath);
  }
});

module.exports = db;
