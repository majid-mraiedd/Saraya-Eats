const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/checkout', orderController.checkout);
router.get('/', orderController.getOrders);
router.get('/admin', orderController.getOrders);
router.get('/active', orderController.getActiveOrder);
router.put('/:id/status', orderController.updateStatus);

module.exports = router;
