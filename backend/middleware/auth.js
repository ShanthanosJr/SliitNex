const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AdminStaff = require('../models/AdminStaff');

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');

            const adminStaff = await AdminStaff.findById(decoded.id).select('-password');
            if (adminStaff) {
                req.user = {
                    _id: adminStaff._id,
                    username: adminStaff.username,
                    firstName: adminStaff.firstName,
                    lastName: adminStaff.lastName,
                    role: adminStaff.role,
                    department: adminStaff.department || null,
                    accountType: 'staff'
                };
                return next();
            }

            req.user = await User.findById(decoded.id).select('-password');
            if (!req.user) {
                return res.status(401).json({ success: false, message: 'Not authorized, user missing' });
            }
            next();
        } catch (error) {
            return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
