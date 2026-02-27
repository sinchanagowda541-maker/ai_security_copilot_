const authService = require('../services/authService');

const authController = {
    register: async (req, res) => {
        try {
            const { email, password, name } = req.body;

            if (!email || !password || !name) {
                return res.status(400).json({ error: 'All fields are required' });
            }

            const result = await authService.register({ email, password, name });
            res.status(201).json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    },

    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password are required' });
            }

            const result = await authService.login(email, password);
            res.json(result);
        } catch (error) {
            res.status(401).json({ error: error.message });
        }
    },

    logout: (req, res) => {
        try {
            const token = req.headers.authorization?.replace('Bearer ', '');
            if (token) {
                authService.logout(token);
            }
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    verify: (req, res) => {
        try {
            const token = req.headers.authorization?.replace('Bearer ', '');
            if (!token) {
                return res.status(401).json({ error: 'No token provided' });
            }

            const user = authService.verifyToken(token);
            if (!user) {
                return res.status(401).json({ error: 'Invalid token' });
            }

            res.json({ user });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = authController;
