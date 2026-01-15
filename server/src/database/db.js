import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Create connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'finance_tracker',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection
export async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ MySQL database connected successfully');
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ MySQL connection error:', error.message);
        return false;
    }
}

// Generic query helper
export async function query(sql, params = []) {
    try {
        const [results] = await pool.execute(sql, params);
        return results;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
}

// Helper to get single row
export async function queryOne(sql, params = []) {
    const results = await query(sql, params);
    return results[0] || null;
}

// Helper for INSERT operations
export async function insert(table, data) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(', ');

    const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
    const result = await query(sql, values);
    return result.insertId;
}

// Helper for UPDATE operations
export async function update(table, id, data) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const setClause = keys.map(key => `${key} = ?`).join(', ');

    const sql = `UPDATE ${table} SET ${setClause} WHERE id = ?`;
    await query(sql, [...values, id]);
    return id;
}

// Helper for DELETE operations
export async function deleteById(table, id) {
    const sql = `DELETE FROM ${table} WHERE id = ?`;
    await query(sql, [id]);
    return true;
}

// Helper for SELECT operations with sorting
export async function selectAll(table, orderBy = 'id', orderDir = 'DESC') {
    // Remove leading dash if present (Base44 convention)
    if (orderBy.startsWith('-')) {
        orderDir = 'DESC';
        orderBy = orderBy.substring(1);
    } else {
        orderDir = 'ASC';
    }

    const sql = `SELECT * FROM ${table} ORDER BY ${orderBy} ${orderDir}`;
    return await query(sql);
}

// Helper for SELECT with WHERE clause
export async function selectWhere(table, conditions, orderBy = 'id', orderDir = 'DESC') {
    const keys = Object.keys(conditions);
    const values = Object.values(conditions);
    const whereClause = keys.map(key => `${key} = ?`).join(' AND ');

    const sql = `SELECT * FROM ${table} WHERE ${whereClause} ORDER BY ${orderBy} ${orderDir}`;
    return await query(sql, values);
}

export default pool;
