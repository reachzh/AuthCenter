const { query } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

class Permission {
    static async create(data) {
        const id = uuidv4();
        const sql = `INSERT INTO permissions (id, user_id, app_id, permission_group_id) 
                     VALUES (?, ?, ?, ?)`;
        const params = [id, data.user_id, data.app_id, data.permission_group_id || null];
        await query(sql, params);
        return id;
    }

    static async findById(id) {
        const sql = `SELECT p.*, u.name as user_name, a.name as app_name, pg.name as group_name 
                     FROM permissions p 
                     LEFT JOIN users u ON p.user_id = u.id 
                     LEFT JOIN applications a ON p.app_id = a.id 
                     LEFT JOIN permission_groups pg ON p.permission_group_id = pg.id 
                     WHERE p.id = ?`;
        const results = await query(sql, [id]);
        return results[0] || null;
    }

    static async findByUserId(userId) {
        const sql = `SELECT p.*, a.name as app_name, pg.name as group_name 
                     FROM permissions p 
                     LEFT JOIN applications a ON p.app_id = a.id 
                     LEFT JOIN permission_groups pg ON p.permission_group_id = pg.id 
                     WHERE p.user_id = ? ORDER BY p.created_at DESC`;
        return await query(sql, [userId]);
    }

    static async findByAppId(appId) {
        const sql = `SELECT p.*, u.name as user_name, pg.name as group_name 
                     FROM permissions p 
                     LEFT JOIN users u ON p.user_id = u.id 
                     LEFT JOIN permission_groups pg ON p.permission_group_id = pg.id 
                     WHERE p.app_id = ? ORDER BY p.created_at DESC`;
        return await query(sql, [appId]);
    }

    static async findAll() {
        const sql = `SELECT p.*, u.name as user_name, a.name as app_name, pg.name as group_name 
                     FROM permissions p 
                     LEFT JOIN users u ON p.user_id = u.id 
                     LEFT JOIN applications a ON p.app_id = a.id 
                     LEFT JOIN permission_groups pg ON p.permission_group_id = pg.id 
                     ORDER BY p.created_at DESC`;
        return await query(sql);
    }

    static async update(id, data) {
        const fields = [];
        const params = [];
        
        if (data.user_id) {
            fields.push('user_id = ?');
            params.push(data.user_id);
        }
        if (data.app_id) {
            fields.push('app_id = ?');
            params.push(data.app_id);
        }
        if (data.permission_group_id !== undefined) {
            fields.push('permission_group_id = ?');
            params.push(data.permission_group_id);
        }
        
        if (fields.length === 0) return;
        
        params.push(id);
        const sql = `UPDATE permissions SET ${fields.join(', ')} WHERE id = ?`;
        await query(sql, params);
    }

    static async delete(id) {
        const sql = 'DELETE FROM permissions WHERE id = ?';
        await query(sql, [id]);
    }

    static async deleteByUserId(userId) {
        const sql = 'DELETE FROM permissions WHERE user_id = ?';
        await query(sql, [userId]);
    }

    static async deleteByAppId(appId) {
        const sql = 'DELETE FROM permissions WHERE app_id = ?';
        await query(sql, [appId]);
    }
}

module.exports = Permission;