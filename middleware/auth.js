const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ success: false, message: '未提供token' });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (!user) {
            return res.status(401).json({ success: false, message: '用户不存在' });
        }
        
        if (user.status !== 1) {
            return res.status(401).json({ success: false, message: '用户已被禁用' });
        }
        
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'token无效或已过期' });
    }
};

const requireAdmin = async (req, res, next) => {
    if (!req.user || !req.user.is_admin) {
        return res.status(403).json({ success: false, message: '仅管理员可访问' });
    }
    next();
};

module.exports = {
    authenticate,
    requireAdmin
};