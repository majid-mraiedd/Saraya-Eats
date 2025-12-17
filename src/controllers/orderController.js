const orderService = require('../services/orderService');

const checkout = (req, res) => {
    const userId = req.user.id;
    orderService.checkout(userId, (err, order) => {
        if (err) return res.status(500).json({ error: err.message });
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
