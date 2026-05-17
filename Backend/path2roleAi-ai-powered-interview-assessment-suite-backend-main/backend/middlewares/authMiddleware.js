const jwt = require('jsonwebtoken');
const { db } = require('../config/db');

// Middleware to protect routes
const protect = async (req, res, next) => {
    try {
        let token = req.headers.authorization;
        if (token && token.startsWith('Bearer ')) {
            token = token.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Search local database for user
            const user = await db.users.findOne({ _id: decoded.id });
            if (!user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }
            
            delete user.password;
            req.user = user;
            next();
        } else {
            res.status(401).json({ message: 'Not authorized, no token' });
        }
    } catch (error) {
        res.status(401).json({ message: 'Not authorized, token failed', error: error.message });
    }
};

module.exports = { protect };