const db = require('./src/config/database');

const defaults = ['Food', 'Drink', 'Snack', 'Dessert'];

console.log('Seeding categories...');

defaults.forEach(cat => {
    db.run(`INSERT INTO categories (name) VALUES (?)`, [cat], (err) => {
        if (err) {
            // console.log(`Skipping ${cat}: ${err.message}`);
        } else {
            console.log(`Added ${cat}`);
        }
    });
});

setTimeout(() => {
    console.log('Done.');
}, 1000);
