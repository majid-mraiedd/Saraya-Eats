require('dotenv').config();

const { JWT_SECRET, ADMIN_USERNAME } = process.env;

// The app refuses to start without a secret, so a default one can never be used by mistake.
if (!JWT_SECRET) {
    console.error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
    process.exit(1);
}

module.exports = { JWT_SECRET, ADMIN_USERNAME };
