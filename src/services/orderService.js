const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');

const checkout = (userId, callback) => {
    // 1. Get Cart
    cartModel.getCartByUserId(userId, (err, cart) => {
        if (err) return callback(err);
        if (!cart) return callback(new Error('Cart not found'));

        // 2. Get Cart Items
        cartModel.getCartItems(cart.id, (err, items) => {
            if (err) return callback(err);
            if (items.length === 0) return callback(new Error('Cart is empty'));

            // 3. Calculate Total
            const totalAmount = items.reduce((sum, item) => sum + item.total, 0);

            // 4. Create Order
            orderModel.createOrder(userId, totalAmount, (err, order) => {
                if (err) return callback(err);

                // 5. Add Items to Order
                let itemsProcessed = 0;
                items.forEach(item => {
                    orderModel.addOrderItem(order.id, item.product_id, item.quantity, item.price, item.selected_variant, (err) => {
                        if (err) console.error('Error adding order item:', err);
                        itemsProcessed++;
                        if (itemsProcessed === items.length) {
                            // 6. Clear Cart
                            cartModel.clearCart(cart.id, (err) => {
                                if (err) console.error('Error clearing cart:', err);
                                callback(null, order);
                            });
                        }
                    });
                });
            });
        });
    });
};

const getOrders = (userId, role, callback) => {
    if (role === 'admin') {
        orderModel.getAllOrdersWithItems(callback);
    } else {
        orderModel.getOrdersByUserId(userId, callback);
    }
};

const getUserActiveOrder = (userId, callback) => {
    orderModel.getUserActiveOrder(userId, callback);
};

const updateOrderStatus = (orderId, status, callback) => {
    orderModel.updateStatus(orderId, status, callback);
};

const getOrderById = (orderId, callback) => {
    orderModel.getOrderById(orderId, callback);
};

module.exports = {
    checkout,
    getOrders,
    updateOrderStatus,
    getUserActiveOrder,
    getOrderById
};
