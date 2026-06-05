const express = require('express');
const Application = require('../models/Application');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { logOperation } = require('../middleware/logger');

const router = express.Router();

router.get('/', authenticate, requireAdmin, async (req, res) => {
    try {
        const applications = await Application.findAll();
        res.json({ success: true, data: applications });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const app = await Application.findById(req.params.id);
        if (!app) {
            return res.status(404).json({ success: false, message: '应用不存在' });
        }
        res.json({ success: true, data: app });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.post('/', authenticate, requireAdmin, logOperation('创建', '应用管理'), async (req, res) => {
    try {
        const { name, app_key, description, status } = req.body;
        
        if (!name || !app_key) {
            return res.status(400).json({ success: false, message: '请提供应用名称和应用密钥' });
        }
        
        const existingApp = await Application.findByAppKey(app_key);
        if (existingApp) {
            return res.status(400).json({ success: false, message: '应用密钥已存在' });
        }
        
        const id = await Application.create({
            name,
            app_key,
            description,
            status: status || 1
        });
        
        res.status(201).json({ success: true, message: '应用创建成功', data: { id } });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.put('/:id', authenticate, requireAdmin, logOperation('更新', '应用管理'), async (req, res) => {
    try {
        const app = await Application.findById(req.params.id);
        if (!app) {
            return res.status(404).json({ success: false, message: '应用不存在' });
        }
        
        await Application.update(req.params.id, req.body);
        res.json({ success: true, message: '应用更新成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.delete('/:id', authenticate, requireAdmin, logOperation('删除', '应用管理'), async (req, res) => {
    try {
        const app = await Application.findById(req.params.id);
        if (!app) {
            return res.status(404).json({ success: false, message: '应用不存在' });
        }
        
        await Application.delete(req.params.id);
        res.json({ success: true, message: '应用删除成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

module.exports = router;