import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { testConnection } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initializeDatabase() {
    console.log('🔧 Initializing database...');

    // Test connection
    const connected = await testConnection();
    if (!connected) {
        console.error('Failed to connect to database. Please check your MySQL configuration.');
        process.exit(1);
    }

    // Read and execute schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Split by semicolon and execute each statement
    const statements = schema
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    try {
        for (const statement of statements) {
            await pool.query(statement);
        }
        console.log('✅ Database schema initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing database schema:', error.message);
        process.exit(1);
    }

    await pool.end();
    console.log('✅ Database initialization complete');
}

initializeDatabase();
