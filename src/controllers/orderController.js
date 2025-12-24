const orderService = require('../services/orderService');

const checkout = (req, res) => {
    const userId = req.user.id;
    orderService.checkout(userId, (err, order) => {
        if (err) return res.status(500).json({ error: err.message });

        // Notify admins of new order
        if (req.io) {
            req.io.to('admins').emit('new_order', order);
        }

        res.status(201).json({ message: 'Order placed successfully', order });
    });
};

const getOrders = (req, res) => {
    const userId = req.user.id;
    const role = req.user.role;
    orderService.getOrders(userId, role, (err, orders) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(orders);
    });
};

const updateStatus = (req, res) => {
    const orderId = req.params.id;
    const { status } = req.body;

    // Check admin role
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    orderService.updateOrderStatus(orderId, status, (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // Get order details to notify the user
        orderService.getOrderById(orderId, (err, order) => {
            if (!err && order && req.io) {
                req.io.to(`user_${order.user_id}`).emit('order_updated', {
                    orderId: order.id,
                    status: status
                });
            }
        });

        res.json({ message: 'Order status updated' });
    });
};

const getActiveOrder = (req, res) => {
    const userId = req.user.id;
    orderService.getUserActiveOrder(userId, (err, order) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(order);
    });
};

module.exports = {
    checkout,
    getOrders,
    updateStatus,
    getActiveOrder
};
