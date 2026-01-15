import express from 'express';
import { selectAll, insert, update, deleteById, queryOne } from '../database/db.js';

const router = express.Router();

// GET /api/recurring - List all recurring transactions
router.get('/', async (req, res) => {
    try {
        const orderBy = req.query.sort || 'id';
        const recurring = await selectAll('recurring_transactions', orderBy);
        res.json(recurring);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/recurring/:id - Get single recurring transaction
router.get('/:id', async (req, res) => {
    try {
        const recurring = await queryOne('SELECT * FROM recurring_transactions WHERE id = ?', [req.params.id]);
        if (!recurring) {
            return res.status(404).json({ error: 'Recurring transaction not found' });
        }
        res.json(recurring);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/recurring - Create new recurring transaction
router.post('/', async (req, res) => {
    try {
        const {
            type, amount, category, frequency, start_date, end_date,
            next_occurrence, notes, is_active, is_bill, is_paid, auto_pay, reminder_days
        } = req.body;

        if (!type || !amount || !category || !frequency || !start_date || !next_occurrence) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const id = await insert('recurring_transactions', {
            type,
            amount,
            category,
            frequency,
            start_date,
            end_date,
            next_occurrence,
            notes,
            is_active: is_active !== undefined ? is_active : true,
            is_bill: is_bill || false,
            is_paid: is_paid || false,
            auto_pay: auto_pay || false,
            reminder_days: reminder_days || 3
        });

        const recurring = await queryOne('SELECT * FROM recurring_transactions WHERE id = ?', [id]);
        res.status(201).json(recurring);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/recurring/:id - Update recurring transaction
router.put('/:id', async (req, res) => {
    try {
        const {
            type, amount, category, frequency, start_date, end_date,
            next_occurrence, notes, is_active, is_bill, is_paid, auto_pay, reminder_days
        } = req.body;

        await update('recurring_transactions', req.params.id, {
            type,
            amount,
            category,
            frequency,
            start_date,
            end_date,
            next_occurrence,
            notes,
            is_active,
            is_bill,
            is_paid,
            auto_pay,
            reminder_days
        });

        const recurring = await queryOne('SELECT * FROM recurring_transactions WHERE id = ?', [req.params.id]);
        res.json(recurring);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/recurring/:id - Delete recurring transaction
router.delete('/:id', async (req, res) => {
    try {
        await deleteById('recurring_transactions', req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
