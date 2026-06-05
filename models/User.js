const { query } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

class User {
    static async create(data) {
        const id = uuidv4();
        const password = await bcrypt.hash(data.password, 10);
        const sql = `INSERT INTO users (id, username, password, name, email, phone, is_admin, status) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        const params = [id, data.username, password, data.name, data.email || null, data.phone || null, data.is_admin || false, data.status || 1];
        await query(sql, params);
        return id;
    }

    static async findById(id) {
        const sql = 'SELECT id, username, name, email, phone, is_admin, status, created_at, updated_at FROM users WHERE id = ?';
        const results = await query(sql, [id]);
        return results[0] || null;
    }

    static async findByUsername(username) {
        const sql = 'SELECT * FROM users WHERE username = ?';
        const results = await query(sql, [username]);
        return results[0] || null;
    }

    static async findAll() {
        const sql = 'SELECT id, username, name, email, phone, is_admin, status, created_at, updated_at FROM users ORDER BY created_at DESC';
        return await query(sql);
    }

    static async update(id, data) {
        const fields = [];
        const params = [];
        
        if (data.name) {
            fields.push('name = ?');
            params.push(data.name);
        }
        if (data.email) {
            fields.push('email = ?');
            params.push(data.email);
        }
        if (data.phone) {
            fields.push('phone = ?');
            params.push(data.phone);
        }
        if (data.is_admin !== undefined) {
            fields.push('is_admin = ?');
            params.push(data.is_admin);
        }
        if (data.status !== undefined) {
            fields.push('status = ?');
            params.push(data.status);
        }
        if (data.password) {
            fields.push('password = ?');
            params.push(await bcrypt.hash(data.password, 10));
        }
        
        if (fields.length === 0) return;
        
        params.push(id);
        const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
        await query(sql, params);
    }

    static async delete(id) {
        const sql = 'DELETE FROM users WHERE id = ?';
        await query(sql, [id]);
    }

    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
}

module.exports = User;