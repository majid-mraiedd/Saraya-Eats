const analyticsModel = require('../models/analyticsModel');

const getAnalytics = (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    analyticsModel.getDashboardStats((err, stats) => {
        if (err) return res.status(500).json({ error: err.message });

        analyticsModel.getRevenueTrend((err, trend) => {
            if (err) return res.status(500).json({ error: err.message });

            analyticsModel.getTopProducts((err, topProducts) => {
                if (err) return res.status(500).json({ error: err.message });

                res.json({
                    stats,
                    trend,
                    topProducts
                });
            });
        });
    });
};

module.exports = {
    getAnalytics
};
