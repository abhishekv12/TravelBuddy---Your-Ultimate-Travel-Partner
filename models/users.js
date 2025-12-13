const mongoose = require('mongoose');

// Define the schema for the User collection
const userSchema = new mongoose.Schema({
    // A unique identifier for the user (e.g., 'user_1678886400000')
    // This is used to link bookings to a specific user.
    id: {
        type: String,
        required: true,
        unique: true
    },
    // The user's full name, provided during registration.
    name: {
        type: String,
        required: true
    },
    // The user's email address, which must be unique.
    email: {
        type: String,
        required: true,
        unique: true
    },
    // The user's hashed password for secure storage.
    password: {
        type: String,
        required: true
    }
});

// Create and export the User model based on the schema
const User = mongoose.model('User', userSchema);

module.exports = User;

