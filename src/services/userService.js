const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');

const registerUser = (userData, callback) => {
    // Basic validation
    if (!userData.username || !userData.password) {
        return callback(new Error('Missing required fields'));
    }

    const saltRounds = 10;
    bcrypt.hash(userData.password, saltRounds, (err, hash) => {
        if (err) {
            return callback(err);
        }

        // Replace plain password with hash
        const userWithHash = { ...userData, password: hash };

        userModel.createUser(userWithHash, (err, newUser) => {
            if (err) {
                return callback(err);
            }
            callback(null, newUser);
        });
    });
};

const loginUser = (username, password, callback) => {
    userModel.findUserByUsername(username, (err, user) => {
        if (err) {
            return callback(err);
        }
        if (!user) {
            return callback(new Error('User not found'));
        }

        bcrypt.compare(password, user.password, (err, result) => {
            if (err) {
                return callback(err);
            }
            if (result) {
                callback(null, user);
            } else {
                callback(new Error('Invalid password'));
            }
        });
    });
};

const getUserById = (id, callback) => {
    userModel.findUserById(id, (err, user) => {
        if (err) return callback(err);
        callback(null, user);
    });
};

const updateUser = (id, userData, callback) => {
    // If password is being updated, hash it
    if (userData.password) {
        const saltRounds = 10;
        bcrypt.hash(userData.password, saltRounds, (err, hash) => {
            if (err) return callback(err);
            userModel.updateUser(id, { ...userData, password: hash }, callback);
        });
    } else {
        userModel.updateUser(id, userData, callback);
    }
};

const getAllUsers = (callback) => {
    userModel.getAllUsers(callback);
};

const deleteUser = (id, callback) => {
    userModel.deleteUser(id, callback);
};

const updateUserRole = (id, role, callback) => {
    userModel.updateUserRole(id, role, callback);
};

module.exports = {
    registerUser,
    loginUser,
    getUserById,
    updateUser,
    getAllUsers,
    deleteUser,
    updateUserRole
};
