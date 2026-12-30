const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const requireAdmin = require('../middleware/requireAdmin');
const upload = require('../middleware/upload');

router.get('/', productController.getAllProducts);
router.post('/admin', authMiddleware, requireAdmin, upload.single('image'), productController.createProduct);
router.delete('/admin/:id', authMiddleware, requireAdmin, productController.deleteProduct);
router.get('/admin/all', authMiddleware, requireAdmin, productController.getAllProductsAdmin);
router.put('/admin/:id/availability', authMiddleware, requireAdmin, productController.updateAvailability);

module.exports = router;
