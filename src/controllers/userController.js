const jwt = require('jsonwebtoken');
const userService = require('../services/userService');

const { JWT_SECRET, ADMIN_USERNAME } = require('../config/env');

const register = (req, res) => {
    const userData = req.body;
    userService.registerUser(userData, (err, user) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.status(201).json({ message: 'User registered successfully', user: { id: user.id, username: user.username } });
    });
};

const login = (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }
    userService.loginUser(username, password, (err, user) => {
        if (err) {
            return res.status(401).json({ error: err.message });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ message: 'Login successful', token, user: { id: user.id, username: user.username, role: user.role } });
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

const getAllUsers = (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Admin access required.' });
    }
    userService.getAllUsers((err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(users.map((u) => ({ ...u, is_root: u.username === ADMIN_USERNAME })));
    });
};

const deleteUser = (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Admin access required.' });
    }
    const { id } = req.params;

    // Fetch user first to check username protection
    userService.getUserById(id, (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'User not found' });

        // Hard protection for the main admin account
        if (user.username === ADMIN_USERNAME) {
            return res.status(403).json({ error: 'Root administrator account cannot be deleted.' });
        }

        userService.deleteUser(id, (err, changes) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'User deleted successfully' });
        });
    });
};

const updateRole = (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Admin access required.' });
    }
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !['student', 'admin'].includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
    }

    // Protection for root admin
    userService.getUserById(id, (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'User not found' });

        if (user.username === ADMIN_USERNAME && role !== 'admin') {
            return res.status(403).json({ error: 'Root administrator cannot be demoted.' });
        }

        userService.updateUserRole(id, role, (err, changes) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: `User role updated to ${role}` });
        });
    });
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    getAllUsers,
    deleteUser,
    updateRole
};
