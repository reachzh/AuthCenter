const { query } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

class OperationLog {
    static async create(data) {
        const id = uuidv4();
        const sql = `INSERT INTO operation_logs (id, operator_id, operator_name, operation_type, operation_module, operation_desc, ip_address) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`;
        const params = [id, data.operator_id, data.operator_name, data.operation_type, data.operation_module, data.operation_desc || null, data.ip_address || null];
        await query(sql, params);
        return id;
    }

    static async findById(id) {
        const sql = 'SELECT * FROM operation_logs WHERE id = ?';
        const results = await query(sql, [id]);
        return results[0] || null;
    }

    static async findByOperatorId(operatorId) {
        const sql = 'SELECT * FROM operation_logs WHERE operator_id = ? ORDER BY created_at DESC';
        return await query(sql, [operatorId]);
    }

    static async findAll() {
        const sql = 'SELECT * FROM operation_logs ORDER BY created_at DESC';
        return await query(sql);
    }

    static async findByModule(module) {
        const sql = 'SELECT * FROM operation_logs WHERE operation_module = ? ORDER BY created_at DESC';
        return await query(sql, [module]);
    }
}

module.exports = OperationLog;