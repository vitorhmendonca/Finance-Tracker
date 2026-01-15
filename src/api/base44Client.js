// API Client to replace Base44 client
// Provides the same interface as base44.entities for seamless migration

const API_BASE_URL = 'http://localhost:3000/api';

class EntityAPI {
    constructor(entityName, endpoint) {
        this.entityName = entityName;
        this.endpoint = endpoint;
    }

    async list(sort = 'id') {
        const response = await fetch(`${API_BASE_URL}/${this.endpoint}?sort=${sort}`);
        if (!response.ok) throw new Error(`Failed to fetch ${this.entityName}`);
        return response.json();
    }

    async get(id) {
        const response = await fetch(`${API_BASE_URL}/${this.endpoint}/${id}`);
        if (!response.ok) throw new Error(`Failed to fetch ${this.entityName}`);
        return response.json();
    }

    async create(data) {
        const response = await fetch(`${API_BASE_URL}/${this.endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error(`Failed to create ${this.entityName}`);
        return response.json();
    }

    async update(id, data) {
        const response = await fetch(`${API_BASE_URL}/${this.endpoint}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error(`Failed to update ${this.entityName}`);
        return response.json();
    }

    async delete(id) {
        const response = await fetch(`${API_BASE_URL}/${this.endpoint}/${id}`, {
            method: 'DELETE',
        });
        if (!response.ok) throw new Error(`Failed to delete ${this.entityName}`);
        return response.json();
    }

    async filter(params) {
        const queryString = new URLSearchParams(params).toString();
        const response = await fetch(`${API_BASE_URL}/${this.endpoint}?${queryString}`);
        if (!response.ok) throw new Error(`Failed to filter ${this.entityName}`);
        return response.json();
    }
}

// AI Integration API
class CoreIntegration {
    async InvokeLLM({ prompt, response_json_schema }) {
        const response = await fetch(`${API_BASE_URL}/ai/recommendations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, response_json_schema }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to get AI recommendations');
        }

        return response.json();
    }
}

// Export API client with same structure as base44
export const base44 = {
    entities: {
        Transaction: new EntityAPI('Transaction', 'transactions'),
        Budget: new EntityAPI('Budget', 'budgets'),
        SavingsGoal: new EntityAPI('SavingsGoal', 'goals'),
        Investment: new EntityAPI('Investment', 'investments'),
        RecurringTransaction: new EntityAPI('RecurringTransaction', 'recurring'),
        Category: new EntityAPI('Category', 'categories'),
    },
    integrations: {
        Core: new CoreIntegration(),
    },
};
