const express = require('express');
const OperationLog = require('../models/OperationLog');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, requireAdmin, async (req, res) => {
    try {
        const logs = await OperationLog.findAll();
        res.json({ success: true, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const log = await OperationLog.findById(req.params.id);
        if (!log) {
            return res.status(404).json({ success: false, message: '操作日志不存在' });
        }
        res.json({ success: true, data: log });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/operator/:operatorId', authenticate, requireAdmin, async (req, res) => {
    try {
        const logs = await OperationLog.findByOperatorId(req.params.operatorId);
        res.json({ success: true, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

router.get('/module/:module', authenticate, requireAdmin, async (req, res) => {
    try {
        const logs = await OperationLog.findByModule(req.params.module);
        res.json({ success: true, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

module.exports = router;