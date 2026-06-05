const express = require('express');
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { logOperation } = require('../middleware/logger');

const router = express.Router();

router.get('/', authenticate, requireAdmin, async (req, res) => {
    try {
        const users = await User.findAll();
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: '用户不存在' });
        }
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.post('/', authenticate, requireAdmin, logOperation('创建', '用户管理'), async (req, res) => {
    try {
        const { username, password, name, email, phone, is_admin, status } = req.body;
        
        if (!username || !password || !name) {
            return res.status(400).json({ success: false, message: '请提供用户名、密码和姓名' });
        }
        
        const existingUser = await User.findByUsername(username);
        if (existingUser) {
            return res.status(400).json({ success: false, message: '用户名已存在' });
        }
        
        const id = await User.create({
            username,
            password,
            name,
            email,
            phone,
            is_admin: is_admin || false,
            status: status || 1
        });
        
        res.status(201).json({ success: true, message: '用户创建成功', data: { id } });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.put('/:id', authenticate, requireAdmin, logOperation('更新', '用户管理'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: '用户不存在' });
        }
        
        await User.update(req.params.id, req.body);
        res.json({ success: true, message: '用户更新成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.delete('/:id', authenticate, requireAdmin, logOperation('删除', '用户管理'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: '用户不存在' });
        }
        
        if (user.is_admin) {
            return res.status(400).json({ success: false, message: '不能删除管理员用户' });
        }
        
        await User.delete(req.params.id);
        res.json({ success: true, message: '用户删除成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

module.exports = router;