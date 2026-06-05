const express = require('express');
const Permission = require('../models/Permission');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { logOperation } = require('../middleware/logger');

const router = express.Router();

router.get('/', authenticate, requireAdmin, async (req, res) => {
    try {
        const permissions = await Permission.findAll();
        res.json({ success: true, data: permissions });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const permission = await Permission.findById(req.params.id);
        if (!permission) {
            return res.status(404).json({ success: false, message: '权限不存在' });
        }
        res.json({ success: true, data: permission });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/user/:userId', authenticate, requireAdmin, async (req, res) => {
    try {
        const permissions = await Permission.findByUserId(req.params.userId);
        res.json({ success: true, data: permissions });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/app/:appId', authenticate, requireAdmin, async (req, res) => {
    try {
        const permissions = await Permission.findByAppId(req.params.appId);
        res.json({ success: true, data: permissions });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.post('/', authenticate, requireAdmin, logOperation('创建', '权限管理'), async (req, res) => {
    try {
        const { user_id, app_id, permission_group_id } = req.body;
        
        if (!user_id || !app_id) {
            return res.status(400).json({ success: false, message: '请提供用户ID和应用ID' });
        }
        
        const id = await Permission.create({
            user_id,
            app_id,
            permission_group_id
        });
        
        res.status(201).json({ success: true, message: '权限创建成功', data: { id } });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.put('/:id', authenticate, requireAdmin, logOperation('更新', '权限管理'), async (req, res) => {
    try {
        const permission = await Permission.findById(req.params.id);
        if (!permission) {
            return res.status(404).json({ success: false, message: '权限不存在' });
        }
        
        await Permission.update(req.params.id, req.body);
        res.json({ success: true, message: '权限更新成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.delete('/:id', authenticate, requireAdmin, logOperation('删除', '权限管理'), async (req, res) => {
    try {
        const permission = await Permission.findById(req.params.id);
        if (!permission) {
            return res.status(404).json({ success: false, message: '权限不存在' });
        }
        
        await Permission.delete(req.params.id);
        res.json({ success: true, message: '权限删除成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

module.exports = router;