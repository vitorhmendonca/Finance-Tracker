import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, eachDayOfInterval, startOfMonth, endOfMonth, isBefore } from "date-fns";

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-3">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{payload[0].payload.date}</p>
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    Balance: ${payload[0].value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
            </div>
        );
    }
    return null;
};

export default function BalanceHistoryChart({ transactions, currentDate }) {
    const chartData = useMemo(() => {
        const start = startOfMonth(currentDate);
        const end = endOfMonth(currentDate);
        const days = eachDayOfInterval({ start, end });

        let cumulativeBalance = 0;
        const data = days.map(day => {
            // Get all transactions up to this day
            const dayTransactions = transactions.filter(t =>
                isBefore(new Date(t.date), day) ||
                format(new Date(t.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
            );

            // Calculate cumulative balance
            cumulativeBalance = dayTransactions.reduce((sum, t) => {
                return sum + (t.type === "income" ? t.amount : -t.amount);
            }, 0);

            return {
                date: format(day, 'MMM d'),
                balance: cumulativeBalance
            };
        });

        return data;
    }, [transactions, currentDate]);

    const maxBalance = Math.max(...chartData.map(d => d.balance), 0);
    const minBalance = Math.min(...chartData.map(d => d.balance), 0);

    return (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
                <defs>
                    <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                    dataKey="date"
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                    tickLine={false}
                />
                <YAxis
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                    tickLine={false}
                    tickFormatter={(value) => `$${value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value}`}
                    domain={[minBalance - 100, maxBalance + 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                    type="monotone"
                    dataKey="balance"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#balanceGradient)"
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}