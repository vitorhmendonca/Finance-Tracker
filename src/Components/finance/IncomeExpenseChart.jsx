import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-popover text-popover-foreground px-4 py-3 rounded-xl shadow-lg border border-border">
                <p className="text-xs text-muted-foreground mb-1">{label}</p>
                <div className="space-y-1">
                    <p className="text-sm">
                        <span className="text-emerald-600 dark:text-emerald-400">Income:</span>{" "}
                        <span className="font-semibold">${payload[0]?.value?.toLocaleString() || 0}</span>
                    </p>
                    <p className="text-sm">
                        <span className="text-rose-600 dark:text-rose-400">Expenses:</span>{" "}
                        <span className="font-semibold">${payload[1]?.value?.toLocaleString() || 0}</span>
                    </p>
                </div>
            </div>
        );
    }
    return null;
};

export default function IncomeExpenseChart({ transactions, currentDate }) {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const data = daysInMonth.map(day => {
        const dayTransactions = transactions.filter(t =>
            isSameDay(new Date(t.date), day)
        );

        const income = dayTransactions
            .filter(t => t.type === "income")
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = dayTransactions
            .filter(t => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0);

        return {
            date: format(day, "MMM d"),
            income,
            expenses
        };
    });

    // Cumulative data for area chart
    let cumulativeIncome = 0;
    let cumulativeExpenses = 0;
    const cumulativeData = data.map(d => {
        cumulativeIncome += d.income;
        cumulativeExpenses += d.expenses;
        return {
            ...d,
            income: cumulativeIncome,
            expenses: cumulativeExpenses
        };
    });

    return (
        <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cumulativeData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        interval="preserveStartEnd"
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        tickFormatter={(value) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
                        width={50}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone"
                        dataKey="income"
                        stroke="#10b981"
                        strokeWidth={2}
                        fill="url(#incomeGradient)"
                    />
                    <Area
                        type="monotone"
                        dataKey="expenses"
                        stroke="#f43f5e"
                        strokeWidth={2}
                        fill="url(#expenseGradient)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}