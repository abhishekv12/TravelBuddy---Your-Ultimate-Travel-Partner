const express = require('express');
const router = express.Router();
const User = require('../models/users'); // Assumes your User model is in ../models/user.js
const bcrypt = require('bcryptjs');

// --- User Registration Endpoint ---
// Path: POST /api/register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    try {
        // 1. Check if user already exists
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }

        // 2. Hash the password for security
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Create a new user with a unique ID
        const newUser = new User({
            id: `user_${Date.now()}`, // Generate a simple unique ID
            name,
            email,
            password: hashedPassword,
        });

        // 4. Save the new user to the database
        await newUser.save();

        res.status(201).json({ message: 'User registered successfully!' });

    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ message: 'Server error during registration.' });
    }
});


// --- User Login Endpoint ---
// Path: POST /api/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide both email and password.' });
    }

    try {
        // 1. Find the user by their email
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }

        // 2. Compare the provided password with the stored hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }

        // 3. Send back user details on successful login
        // This is what Tblogin.js will save to localStorage
        res.status(200).json({
            message: 'Login successful!',
            userId: user.id, // The unique user ID
            name: user.name   // The user's name
        });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: 'Server error during login.' });
    }
});

module.exports = router;
