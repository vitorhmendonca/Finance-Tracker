import express from 'express';
import { selectAll, insert, update, deleteById, queryOne } from '../database/db.js';

const router = express.Router();

// GET /api/goals - List all savings goals
router.get('/', async (req, res) => {
    try {
        const orderBy = req.query.sort || '-created_date';
        const goals = await selectAll('savings_goals', orderBy);
        res.json(goals);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/goals/:id - Get single goal
router.get('/:id', async (req, res) => {
    try {
        const goal = await queryOne('SELECT * FROM savings_goals WHERE id = ?', [req.params.id]);
        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }
        res.json(goal);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/goals - Create new goal
router.post('/', async (req, res) => {
    try {
        const { name, target_amount, current_amount, target_date, category, color, status } = req.body;

        if (!name || !target_amount || !target_date) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const id = await insert('savings_goals', {
            name,
            target_amount,
            current_amount: current_amount || 0,
            target_date,
            category,
            color: color || 'blue',
            status: status || 'active'
        });

        const goal = await queryOne('SELECT * FROM savings_goals WHERE id = ?', [id]);
        res.status(201).json(goal);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/goals/:id - Update goal
router.put('/:id', async (req, res) => {
    try {
        const { name, target_amount, current_amount, target_date, category, color, status } = req.body;
        await update('savings_goals', req.params.id, {
            name,
            target_amount,
            current_amount,
            target_date,
            category,
            color,
            status
        });
        const goal = await queryOne('SELECT * FROM savings_goals WHERE id = ?', [req.params.id]);
        res.json(goal);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/goals/:id - Delete goal
router.delete('/:id', async (req, res) => {
    try {
        await deleteById('savings_goals', req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
