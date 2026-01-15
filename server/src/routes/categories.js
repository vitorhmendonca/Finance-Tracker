import express from 'express';
import { selectAll, insert, update, deleteById, queryOne } from '../database/db.js';

const router = express.Router();

// GET /api/categories - List all categories
router.get('/', async (req, res) => {
    try {
        const categories = await selectAll('categories', 'name', 'ASC');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/categories/:id - Get single category
router.get('/:id', async (req, res) => {
    try {
        const category = await queryOne('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/categories - Create new category
router.post('/', async (req, res) => {
    try {
        const { name, type, icon, color, is_default } = req.body;

        if (!name || !type) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const id = await insert('categories', {
            name,
            type,
            icon,
            color: color || 'blue',
            is_default: is_default || false
        });

        const category = await queryOne('SELECT * FROM categories WHERE id = ?', [id]);
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/categories/:id - Update category
router.put('/:id', async (req, res) => {
    try {
        const { name, type, icon, color, is_default } = req.body;
        await update('categories', req.params.id, { name, type, icon, color, is_default });
        const category = await queryOne('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/categories/:id - Delete category
router.delete('/:id', async (req, res) => {
    try {
        await deleteById('categories', req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
