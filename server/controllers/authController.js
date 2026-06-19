const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { logActivity } = require('../config/socket');

const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};

// @route  POST /api/auth/register
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        console.log('Request body:', req.body);

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        const user = await User.create({ name, email, password });

        // Log activity
        await logActivity(user._id, 'USER_REGISTER', `Registered a new account`);

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token: generateToken(user._id),
            user: { id: user._id, name: user.name, email: user.email },
        });

    } catch (error) {
        console.error('REGISTER ERROR:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
};
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('name email');
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// module.exports = { registerUser, loginUser, getUsers };

// @route  POST /api/auth/login
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ success: false, message: 'Email and password are required' });

        const user = await User.findOne({ email });
        if (!user)
            return res.status(401).json({ success: false, message: 'Invalid email or password' });

        const isMatch = await user.matchPassword(password);
        if (!isMatch)
            return res.status(401).json({ success: false, message: 'Invalid email or password' });

        // Log activity
        await logActivity(user._id, 'USER_LOGIN', `Logged into the workspace`);

        res.json({
            success: true,
            message: 'Login successful',
            token: generateToken(user._id),
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
};

module.exports = { registerUser, loginUser, getUsers };