const cartModel = require('../models/cartModel');

const addToCart = (userId, productId, quantity, selectedVariant, callback) => {
    if (!userId || !productId || !quantity) {
        return callback(new Error('Missing required fields'));
    }

    cartModel.getCartByUserId(userId, (err, cart) => {
        if (err) return callback(err);

        if (!cart) {
            cartModel.createCart(userId, (err, newCart) => {
                if (err) return callback(err);
                cartModel.addItemToCart(newCart.id, productId, quantity, selectedVariant, callback);
            });
        } else {
            cartModel.addItemToCart(cart.id, productId, quantity, selectedVariant, callback);
        }
    });
};

const getCart = (userId, callback) => {
    cartModel.getCartByUserId(userId, (err, cart) => {
        if (err) return callback(err);
        if (!cart) return callback(null, null);

        cartModel.getCartItems(cart.id, (err, items) => {
            if (err) return callback(err);

            const total = items.reduce((sum, item) => sum + item.total, 0);
            callback(null, { id: cart.id, items, total });
        });
    });
};

const removeFromCart = (itemId, callback) => {
    cartModel.removeItem(itemId, callback);
};

const updateItem = (itemId, quantity, callback) => {
    if (quantity <= 0) {
        return cartModel.removeItem(itemId, callback);
    }
    cartModel.updateItemQuantity(itemId, quantity, callback);
};

module.exports = {
    addToCart,
    getCart,
    removeFromCart,
    updateItem
};
