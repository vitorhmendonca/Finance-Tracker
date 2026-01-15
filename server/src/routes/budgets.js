import express from 'express';
import { selectAll, selectWhere, insert, update, deleteById, queryOne } from '../database/db.js';

const router = express.Router();

// GET /api/budgets - List budgets with optional filtering by month_year
router.get('/', async (req, res) => {
    try {
        const { month_year } = req.query;

        let budgets;
        if (month_year) {
            budgets = await selectWhere('budgets', { month_year }, 'id', 'DESC');
        } else {
            budgets = await selectAll('budgets', 'id', 'DESC');
        }

        res.json(budgets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/budgets/:id - Get single budget
router.get('/:id', async (req, res) => {
    try {
        const budget = await queryOne('SELECT * FROM budgets WHERE id = ?', [req.params.id]);
        if (!budget) {
            return res.status(404).json({ error: 'Budget not found' });
        }
        res.json(budget);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/budgets - Create new budget
router.post('/', async (req, res) => {
    try {
        const { category, monthly_limit, month_year } = req.body;

        if (!category || !monthly_limit || !month_year) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const id = await insert('budgets', { category, monthly_limit, month_year });
        const budget = await queryOne('SELECT * FROM budgets WHERE id = ?', [id]);
        res.status(201).json(budget);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/budgets/:id - Update budget
router.put('/:id', async (req, res) => {
    try {
        const { category, monthly_limit, month_year } = req.body;
        await update('budgets', req.params.id, { category, monthly_limit, month_year });
        const budget = await queryOne('SELECT * FROM budgets WHERE id = ?', [req.params.id]);
        res.json(budget);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/budgets/:id - Delete budget
router.delete('/:id', async (req, res) => {
    try {
        await deleteById('budgets', req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
