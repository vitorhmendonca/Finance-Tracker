import express from 'express';
import { selectAll, insert, update, deleteById, queryOne } from '../database/db.js';

const router = express.Router();

// GET /api/transactions - List all transactions with optional sorting
router.get('/', async (req, res) => {
    try {
        const orderBy = req.query.sort || '-date';
        const transactions = await selectAll('transactions', orderBy);
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/transactions/:id - Get single transaction
router.get('/:id', async (req, res) => {
    try {
        const transaction = await queryOne('SELECT * FROM transactions WHERE id = ?', [req.params.id]);
        if (!transaction) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        res.json(transaction);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/transactions - Create new transaction
router.post('/', async (req, res) => {
    try {
        const { type, amount, category, date, notes } = req.body;

        // Validation
        if (!type || !amount || !category || !date) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const id = await insert('transactions', { type, amount, category, date, notes });
        const transaction = await queryOne('SELECT * FROM transactions WHERE id = ?', [id]);
        res.status(201).json(transaction);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/transactions/:id - Update transaction
router.put('/:id', async (req, res) => {
    try {
        const { type, amount, category, date, notes } = req.body;
        await update('transactions', req.params.id, { type, amount, category, date, notes });
        const transaction = await queryOne('SELECT * FROM transactions WHERE id = ?', [req.params.id]);
        res.json(transaction);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/transactions/:id - Delete transaction
router.delete('/:id', async (req, res) => {
    try {
        await deleteById('transactions', req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
