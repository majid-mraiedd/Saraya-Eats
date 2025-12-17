const Category = require('../models/categoryModel');

const getAllCategories = (callback) => {
    Category.getAllCategories(callback);
};

const createCategory = (name, callback) => {
    if (!name) return callback(new Error("Category name is required"));
    Category.createCategory(name, callback);
};

const deleteCategory = (id, callback) => {
    Category.deleteCategory(id, callback);
};

module.exports = {
    getAllCategories,
    createCategory,
    deleteCategory
};
