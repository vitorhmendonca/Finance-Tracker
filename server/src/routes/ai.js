import express from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// Initialize OpenAI (only if API key is provided)
let openai = null;
if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    });
}

// POST /api/ai/recommendations - Get AI financial recommendations
router.post('/recommendations', async (req, res) => {
    try {
        // Check if OpenAI is configured
        if (!openai) {
            return res.status(503).json({
                error: 'AI service not configured',
                message: 'OpenAI API key not set. Add OPENAI_API_KEY to your .env file to enable AI recommendations.'
            });
        }

        const { prompt, response_json_schema } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        // Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are a professional financial advisor providing personalized financial advice.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            response_format: response_json_schema ? {
                type: 'json_schema',
                json_schema: {
                    name: 'financial_recommendations',
                    strict: true,
                    schema: response_json_schema
                }
            } : { type: 'text' },
            temperature: 0.7,
            max_tokens: 2000
        });

        const content = completion.choices[0].message.content;
        const result = response_json_schema ? JSON.parse(content) : { response: content };

        res.json(result);
    } catch (error) {
        console.error('OpenAI API error:', error);
        res.status(500).json({
            error: 'Failed to get AI recommendations',
            message: error.message
        });
    }
});

export default router;
