const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/profile', authMiddleware, userController.getProfile);
router.put('/profile', authMiddleware, userController.updateProfile);
router.get('/admin/all', authMiddleware, userController.getAllUsers);
router.delete('/admin/:id', authMiddleware, userController.deleteUser);
router.put('/admin/:id/role', authMiddleware, userController.updateRole);

module.exports = router;
