const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware); // Protect all cart routes

router.get('/', cartController.getCart);
router.post('/add', cartController.addItem);
router.put('/:itemId', cartController.updateItem);
router.delete('/:itemId', cartController.removeItem);

module.exports = router;
