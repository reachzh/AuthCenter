const express = require('express');
const PermissionGroup = require('../models/PermissionGroup');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { logOperation } = require('../middleware/logger');

const router = express.Router();

router.get('/', authenticate, requireAdmin, async (req, res) => {
    try {
        const groups = await PermissionGroup.findAll();
        res.json({ success: true, data: groups });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const group = await PermissionGroup.findById(req.params.id);
        if (!group) {
            return res.status(404).json({ success: false, message: '权限组不存在' });
        }
        res.json({ success: true, data: group });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.post('/', authenticate, requireAdmin, logOperation('创建', '权限组管理'), async (req, res) => {
    try {
        const { name, description } = req.body;
        
        if (!name) {
            return res.status(400).json({ success: false, message: '请提供权限组名称' });
        }
        
        const id = await PermissionGroup.create({
            name,
            description
        });
        
        res.status(201).json({ success: true, message: '权限组创建成功', data: { id } });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.put('/:id', authenticate, requireAdmin, logOperation('更新', '权限组管理'), async (req, res) => {
    try {
        const group = await PermissionGroup.findById(req.params.id);
        if (!group) {
            return res.status(404).json({ success: false, message: '权限组不存在' });
        }
        
        await PermissionGroup.update(req.params.id, req.body);
        res.json({ success: true, message: '权限组更新成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.delete('/:id', authenticate, requireAdmin, logOperation('删除', '权限组管理'), async (req, res) => {
    try {
        const group = await PermissionGroup.findById(req.params.id);
        if (!group) {
            return res.status(404).json({ success: false, message: '权限组不存在' });
        }
        
        await PermissionGroup.delete(req.params.id);
        res.json({ success: true, message: '权限组删除成功' });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

module.exports = router;