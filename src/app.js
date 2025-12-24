require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

// Import Routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Adjust as needed for production
    }
});

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Attach io to req so controllers can use it
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Logging middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// io connection handler
io.on('connection', (socket) => {
    console.log('A user connected');

    socket.on('join', (userId) => {
        if (userId) {
            socket.join(`user_${userId}`);
            console.log(`User ${userId} joined room: user_${userId}`);
        }
    });

    socket.on('admin_join', () => {
        socket.join('admins');
        console.log('An admin joined the admins room');
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// API Routes (Register these BEFORE static files)
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/analytics', analyticsRoutes);

// Static files
// 1. Serve static files from the public folder
app.use(express.static(path.join(__dirname, '../public')));

// 2. Serve uploads
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Serve frontend for any other route (SPA style fallback)
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start Server
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = { app, server, io }; // Export for testing if needed
