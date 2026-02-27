const userModel = require('../models/userModel');
const crypto = require('crypto');

const authService = {
    register: async (userData) => {
        const { email, password, name } = userData;

        // Validate input
        if (!email || !password || !name) {
            throw new Error('All fields are required');
        }

        // Check if user already exists
        const existingUser = userModel.findByEmail(email);
        if (existingUser) {
            throw new Error('User already exists');
        }

        // Create new user
        const user = userModel.create({ email, password, name });
        
        // Generate token
        const token = authService.generateToken();
        userModel.createSession(user.id, token);

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            },
            token
        };
    },

    login: async (email, password) => {
        // Find user
        const user = userModel.findByEmail(email);
        if (!user) {
            throw new Error('Invalid credentials');
        }

        // Validate password
        if (!userModel.validatePassword(user, password)) {
            throw new Error('Invalid credentials');
        }

        // Generate token
        const token = authService.generateToken();
        userModel.createSession(user.id, token);

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            },
            token
        };
    },

    logout: (token) => {
        userModel.deleteSession(token);
        return { success: true };
    },

    verifyToken: (token) => {
        const userId = userModel.getSession(token);
        if (!userId) {
            return null;
        }
        const user = userModel.findById(userId);
        if (!user) {
            return null;
        }
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
        };
    },

    generateToken: () => {
        return crypto.randomBytes(32).toString('hex');
    }
};

module.exports = authService;
