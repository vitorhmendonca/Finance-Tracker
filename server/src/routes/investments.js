import express from 'express';
import { selectAll, insert, update, deleteById, queryOne } from '../database/db.js';

const router = express.Router();

// GET /api/investments - List all investments
router.get('/', async (req, res) => {
    try {
        const orderBy = req.query.sort || '-created_date';
        const investments = await selectAll('investments', orderBy);
        res.json(investments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/investments/:id - Get single investment
router.get('/:id', async (req, res) => {
    try {
        const investment = await queryOne('SELECT * FROM investments WHERE id = ?', [req.params.id]);
        if (!investment) {
            return res.status(404).json({ error: 'Investment not found' });
        }
        res.json(investment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/investments - Create new investment
router.post('/', async (req, res) => {
    try {
        const { asset_name, asset_type, quantity, purchase_price, purchase_date, current_price, notes } = req.body;

        if (!asset_name || !asset_type || !quantity || !purchase_price || !purchase_date) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const id = await insert('investments', {
            asset_name,
            asset_type,
            quantity,
            purchase_price,
            purchase_date,
            current_price,
            last_updated: current_price ? new Date().toISOString() : null,
            notes
        });

        const investment = await queryOne('SELECT * FROM investments WHERE id = ?', [id]);
        res.status(201).json(investment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/investments/:id - Update investment
router.put('/:id', async (req, res) => {
    try {
        const { asset_name, asset_type, quantity, purchase_price, purchase_date, current_price, notes } = req.body;
        await update('investments', req.params.id, {
            asset_name,
            asset_type,
            quantity,
            purchase_price,
            purchase_date,
            current_price,
            last_updated: current_price ? new Date().toISOString() : null,
            notes
        });
        const investment = await queryOne('SELECT * FROM investments WHERE id = ?', [req.params.id]);
        res.json(investment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/investments/:id - Delete investment
router.delete('/:id', async (req, res) => {
    try {
        await deleteById('investments', req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
