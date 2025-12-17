const jwt = require('jsonwebtoken');
const userService = require('../services/userService');

const SECRET_KEY = process.env.JWT_SECRET || 'your_fallback_secret_key';

const register = (req, res) => {
    const userData = req.body;
    userService.registerUser(userData, (err, user) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.status(201).json({ message: 'User registered successfully', user: { id: user.id, username: user.username, email: user.email } });
    });
};

const login = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    userService.loginUser(email, password, (err, user) => {
        if (err) {
            return res.status(401).json({ error: err.message });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            SECRET_KEY,
            { expiresIn: '1h' }
        );

        res.json({ message: 'Login successful', token, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
    });
};

const getProfile = (req, res) => {
    // req.user is set by authMiddleware
    userService.getUserById(req.user.id, (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    });
};

const updateProfile = (req, res) => {
    const userData = req.body;
    userService.updateUser(req.user.id, userData, (err, changes) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Profile updated successfully' });
    });
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile
};
