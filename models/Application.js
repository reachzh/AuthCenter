const { query } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

class Application {
    static async create(data) {
        const id = uuidv4();
        const appSecret = await bcrypt.hash(data.app_secret || uuidv4(), 10);
        const sql = `INSERT INTO applications (id, name, app_key, app_secret, description, status) 
                     VALUES (?, ?, ?, ?, ?, ?)`;
        const params = [id, data.name, data.app_key, appSecret, data.description || null, data.status || 1];
        await query(sql, params);
        return id;
    }

    static async findById(id) {
        const sql = 'SELECT id, name, app_key, description, status, created_at, updated_at FROM applications WHERE id = ?';
        const results = await query(sql, [id]);
        return results[0] || null;
    }

    static async findByAppKey(appKey) {
        const sql = 'SELECT * FROM applications WHERE app_key = ?';
        const results = await query(sql, [appKey]);
        return results[0] || null;
    }

    static async findAll() {
        const sql = 'SELECT id, name, app_key, description, status, created_at, updated_at FROM applications ORDER BY created_at DESC';
        return await query(sql);
    }

    static async update(id, data) {
        const fields = [];
        const params = [];
        
        if (data.name) {
            fields.push('name = ?');
            params.push(data.name);
        }
        if (data.app_key) {
            fields.push('app_key = ?');
            params.push(data.app_key);
        }
        if (data.app_secret) {
            fields.push('app_secret = ?');
            params.push(await bcrypt.hash(data.app_secret, 10));
        }
        if (data.description) {
            fields.push('description = ?');
            params.push(data.description);
        }
        if (data.status !== undefined) {
            fields.push('status = ?');
            params.push(data.status);
        }
        
        if (fields.length === 0) return;
        
        params.push(id);
        const sql = `UPDATE applications SET ${fields.join(', ')} WHERE id = ?`;
        await query(sql, params);
    }

    static async delete(id) {
        const sql = 'DELETE FROM applications WHERE id = ?';
        await query(sql, [id]);
    }

    static async verifySecret(plainSecret, hashedSecret) {
        return await bcrypt.compare(plainSecret, hashedSecret);
    }
}

module.exports = Application;