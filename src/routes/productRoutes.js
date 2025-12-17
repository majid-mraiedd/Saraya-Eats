const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.get('/', productController.getAllProducts);
router.post('/admin', authMiddleware, upload.single('image'), productController.createProduct);
router.delete('/admin/:id', authMiddleware, productController.deleteProduct);
router.get('/admin/all', authMiddleware, productController.getAllProductsAdmin);
router.put('/admin/:id/availability', authMiddleware, productController.updateAvailability);

module.exports = router;
