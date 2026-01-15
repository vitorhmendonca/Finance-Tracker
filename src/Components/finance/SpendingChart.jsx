import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { categoryConfig } from "./CategoryBadge";

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-popover text-popover-foreground px-3 py-2 rounded-lg shadow-lg border border-border">
                <p className="text-sm font-medium capitalize">{payload[0].payload.category}</p>
                <p className="text-lg font-bold">${payload[0].value.toLocaleString()}</p>
            </div>
        );
    }
    return null;
};

export default function SpendingChart({ transactions }) {
    // Group expenses by category
    const categoryTotals = transactions
        .filter(t => t.type === "expense")
        .reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + t.amount;
            return acc;
        }, {});

    const data = Object.entries(categoryTotals)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 6);

    const getBarColor = (category) => {
        const colorMap = {
            food: "#f97316",
            transport: "#3b82f6",
            rent: "#a855f7",
            utilities: "#eab308",
            entertainment: "#ec4899",
            health: "#ef4444",
            education: "#6366f1",
            other: "#64748b"
        };
        return colorMap[category] || "#64748b";
    };

    if (data.length === 0) {
        return (
            <div className="h-[200px] flex items-center justify-center text-slate-400">
                No expense data to display
            </div>
        );
    }

    return (
        <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 0, right: 20 }}>
                    <XAxis type="number" hide />
                    <YAxis
                        type="category"
                        dataKey="category"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#64748b', textTransform: 'capitalize' }}
                        width={80}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                    <Bar dataKey="amount" radius={[0, 6, 6, 0]} maxBarSize={24}>
                        {data.map((entry, index) => (
                            <Cell key={index} fill={getBarColor(entry.category)} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}