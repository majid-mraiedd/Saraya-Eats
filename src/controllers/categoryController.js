const categoryService = require('../services/categoryService');

const getAllCategories = (req, res) => {
    categoryService.getAllCategories((err, categories) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(categories);
    });
};

const createCategory = (req, res) => {
    const { name } = req.body;
    categoryService.createCategory(name, (err, category) => {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json(category);
    });
};

const deleteCategory = (req, res) => {
    const { id } = req.params;
    categoryService.deleteCategory(id, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json({ message: "Category deleted" });
    });
};

module.exports = {
    getAllCategories,
    createCategory,
    deleteCategory
};
