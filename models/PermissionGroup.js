const { query } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

class PermissionGroup {
    static async create(data) {
        const id = uuidv4();
        const sql = `INSERT INTO permission_groups (id, name, description) 
                     VALUES (?, ?, ?)`;
        const params = [id, data.name, data.description || null];
        await query(sql, params);
        return id;
    }

    static async findById(id) {
        const sql = 'SELECT id, name, description, created_at, updated_at FROM permission_groups WHERE id = ?';
        const results = await query(sql, [id]);
        return results[0] || null;
    }

    static async findAll() {
        const sql = 'SELECT id, name, description, created_at, updated_at FROM permission_groups ORDER BY created_at DESC';
        return await query(sql);
    }

    static async update(id, data) {
        const fields = [];
        const params = [];
        
        if (data.name) {
            fields.push('name = ?');
            params.push(data.name);
        }
        if (data.description) {
            fields.push('description = ?');
            params.push(data.description);
        }
        
        if (fields.length === 0) return;
        
        params.push(id);
        const sql = `UPDATE permission_groups SET ${fields.join(', ')} WHERE id = ?`;
        await query(sql, params);
    }

    static async delete(id) {
        const sql = 'DELETE FROM permission_groups WHERE id = ?';
        await query(sql, [id]);
    }
}

module.exports = PermissionGroup;