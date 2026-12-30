const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const requireAdmin = require('../middleware/requireAdmin');

// Public: Get all categories
router.get('/', categoryController.getAllCategories);

// Admin only: Create & Delete
router.post('/', authMiddleware, requireAdmin, categoryController.createCategory);
router.delete('/:id', authMiddleware, requireAdmin, categoryController.deleteCategory);

module.exports = router;
