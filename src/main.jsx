import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';

// Import Layout
import Layout from './Layout';

// Import Pages
import Dashboard from './Pages/Dashboard';
import Transactions from './Pages/Transactions';
import Recurring from './Pages/Recurring';
import Investments from './Pages/Investments';
import Goals from './Pages/Goals';
import Budgets from './Pages/Budgets';
import Categories from './Pages/Categories';
import Settings from './Pages/Settings';

// Import App wrapper (Theme Provider)
import App from './Pages/_app';

// Create Query Client
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
        },
    },
});

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <QueryClientProvider client={queryClient}>
            <App>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/dashboard" element={<Layout currentPageName="Dashboard"><Dashboard /></Layout>} />
                        <Route path="/transactions" element={<Layout currentPageName="Transactions"><Transactions /></Layout>} />
                        <Route path="/recurring" element={<Layout currentPageName="Recurring"><Recurring /></Layout>} />
                        <Route path="/investments" element={<Layout currentPageName="Investments"><Investments /></Layout>} />
                        <Route path="/goals" element={<Layout currentPageName="Goals"><Goals /></Layout>} />
                        <Route path="/budgets" element={<Layout currentPageName="Budgets"><Budgets /></Layout>} />
                        <Route path="/categories" element={<Layout currentPageName="Categories"><Categories /></Layout>} />
                        <Route path="/settings" element={<Layout currentPageName="Settings"><Settings /></Layout>} />
                    </Routes>
                </BrowserRouter>
            </App>
        </QueryClientProvider>
    </React.StrictMode>
);
