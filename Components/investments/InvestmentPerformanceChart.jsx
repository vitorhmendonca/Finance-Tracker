import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1 capitalize">{data.type}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Value: ${data.value.toLocaleString()}
                </p>
                <p className={`text-xs font-medium mt-1 ${data.gainLoss >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {data.gainLoss >= 0 ? '+' : ''}${data.gainLoss.toLocaleString()} ({data.gainLossPercent.toFixed(1)}%)
                </p>
            </div>
        );
    }
    return null;
};

export default function InvestmentPerformanceChart({ investments }) {
    const chartData = useMemo(() => {
        const byType = investments.reduce((acc, inv) => {
            if (!acc[inv.asset_type]) {
                acc[inv.asset_type] = { cost: 0, value: 0 };
            }
            const currentPrice = inv.current_price || inv.purchase_price;
            acc[inv.asset_type].cost += inv.quantity * inv.purchase_price;
            acc[inv.asset_type].value += inv.quantity * currentPrice;
            return acc;
        }, {});

        return Object.entries(byType).map(([type, data]) => ({
            type,
            value: data.value,
            gainLoss: data.value - data.cost,
            gainLossPercent: ((data.value - data.cost) / data.cost) * 100
        }));
    }, [investments]);

    if (chartData.length === 0) {
        return (
            <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500">
                <p className="text-sm">No investment data</p>
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                    dataKey="type"
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                    tickLine={false}
                    tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
                />
                <YAxis
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                    tickLine={false}
                    tickFormatter={(value) => `$${value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                        <Cell
                            key={`cell-${index}`}
                            fill={entry.gainLoss >= 0 ? '#10b981' : '#f43f5e'}
                        />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}