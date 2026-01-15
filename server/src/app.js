import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './database/db.js';

// Import routes
import transactionsRouter from './routes/transactions.js';
import budgetsRouter from './routes/budgets.js';
import goalsRouter from './routes/goals.js';
import investmentsRouter from './routes/investments.js';
import recurringRouter from './routes/recurring.js';
import categoriesRouter from './routes/categories.js';
import aiRouter from './routes/ai.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Finance Tracker API is running' });
});

// API Routes
app.use('/api/transactions', transactionsRouter);
app.use('/api/budgets', budgetsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/investments', investmentsRouter);
app.use('/api/recurring', recurringRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/ai', aiRouter);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Start server
async function startServer() {
    // Test database connection
    const connected = await testConnection();
    if (!connected) {
        console.error('⚠️  Warning: Could not connect to database. Please check your MySQL configuration.');
        console.error('Make sure MySQL is running and the database exists.');
        console.error('Run: npm run init-db to initialize the database');
    }

    app.listen(PORT, () => {
        console.log(`\n🚀 Finance Tracker API Server`);
        console.log(`📡 Server running on http://localhost:${PORT}`);
        console.log(`🏥 Health check: http://localhost:${PORT}/health`);
        console.log(`\n📚 API Endpoints:`);
        console.log(`   GET    /api/transactions`);
        console.log(`   POST   /api/transactions`);
        console.log(`   GET    /api/budgets`);
        console.log(`   GET    /api/goals`);
        console.log(`   GET    /api/investments`);
        console.log(`   GET    /api/recurring`);
        console.log(`   GET    /api/categories`);
        console.log(`   POST   /api/ai/recommendations`);
        console.log(`\n💡 Press Ctrl+C to stop\n`);
    });
}

startServer();
