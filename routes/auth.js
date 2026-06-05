const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OperationLog = require('../models/OperationLog');

const router = express.Router();

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ success: false, message: '请提供用户名和密码' });
        }
        
        const user = await User.findByUsername(username);
        
        if (!user) {
            return res.status(401).json({ success: false, message: '用户名或密码错误' });
        }
        
        if (user.status !== 1) {
            return res.status(401).json({ success: false, message: '用户已被禁用' });
        }
        
        if (!user.is_admin) {
            return res.status(403).json({ success: false, message: '仅管理员可登录' });
        }
        
        const isPasswordValid = await User.verifyPassword(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: '用户名或密码错误' });
        }
        
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
        
        await OperationLog.create({
            operator_id: user.id,
            operator_name: user.name,
            operation_type: '登录',
            operation_module: '认证',
            operation_desc: `用户 ${user.name} 登录系统`,
            ip_address: req.ip
        });
        
        res.json({ 
            success: true, 
            message: '登录成功',
            data: {
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    name: user.name,
                    email: user.email,
                    is_admin: user.is_admin
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

module.exports = router;