const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');

console.log('Category Routes Loaded');
console.log('Controller getAllCategories type:', typeof categoryController.getAllCategories);

// Public: Get all categories
router.get('/', (req, res, next) => {
    console.log('Accessing /api/categories root');
    categoryController.getAllCategories(req, res, next);
});

// Admin only: Create & Delete
router.post('/', authMiddleware, categoryController.createCategory);
router.delete('/:id', authMiddleware, categoryController.deleteCategory);

module.exports = router;
