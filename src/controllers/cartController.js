const cartService = require('../services/cartService');

const getCart = (req, res) => {
    const userId = req.user.id;
    cartService.getCart(userId, (err, cart) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!cart) return res.json({ items: [], total: 0 });

        res.json(cart);
    });
};

const addItem = (req, res) => {
    const userId = req.user.id;
    const { productId, quantity, selectedVariant } = req.body;

    if (!productId || !quantity) {
        return res.status(400).json({ error: 'Product ID and quantity are required' });
    }

    cartService.addToCart(userId, productId, quantity, selectedVariant, (err, item) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json({ message: 'Item added to cart', item });
    });
};

const removeItem = (req, res) => {
    const itemId = req.params.itemId;
    cartService.removeFromCart(itemId, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Item removed' });
    });
};

const updateItem = (req, res) => {
    const itemId = req.params.itemId;
    const { quantity } = req.body;

    cartService.updateItem(itemId, quantity, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Item updated' });
    });
};

module.exports = {
    getCart,
    addItem,
    removeItem,
    updateItem
};
