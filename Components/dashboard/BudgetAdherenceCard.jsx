import { useMemo } from "react";
import { PiggyBank, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export default function BudgetAdherenceCard({ budgets, transactions }) {
    const budgetStatus = useMemo(() => {
        const categorySpending = transactions
            .filter(t => t.type === "expense")
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const statuses = budgets.map(budget => {
            const spent = categorySpending[budget.category] || 0;
            const percentage = (spent / budget.monthly_limit) * 100;

            let status = "on-track";
            if (percentage >= 100) status = "exceeded";
            else if (percentage >= 80) status = "warning";

            return {
                category: budget.category,
                spent,
                limit: budget.monthly_limit,
                percentage,
                status
            };
        });

        const onTrack = statuses.filter(s => s.status === "on-track").length;
        const warning = statuses.filter(s => s.status === "warning").length;
        const exceeded = statuses.filter(s => s.status === "exceeded").length;

        return { statuses, onTrack, warning, exceeded };
    }, [budgets, transactions]);

    if (budgets.length === 0) {
        return null;
    }

    const StatusIcon = ({ status }) => {
        if (status === "exceeded") return <AlertTriangle className="w-4 h-4 text-red-500" />;
        if (status === "warning") return <TrendingUp className="w-4 h-4 text-amber-500" />;
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-6">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700">
                    <PiggyBank className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Budget Adherence</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {budgetStatus.onTrack} on track • {budgetStatus.warning} warning • {budgetStatus.exceeded} exceeded
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                {budgetStatus.statuses.slice(0, 4).map((item, idx) => (
                    <div key={idx}>
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <StatusIcon status={item.status} />
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 capitalize">
                                    {item.category}
                                </span>
                            </div>
                            <span className={cn(
                                "text-sm font-semibold",
                                item.status === "exceeded" ? "text-red-600 dark:text-red-400" :
                                    item.status === "warning" ? "text-amber-600 dark:text-amber-400" :
                                        "text-emerald-600 dark:text-emerald-400"
                            )}>
                                ${item.spent.toFixed(0)} / ${item.limit}
                            </span>
                        </div>
                        <Progress
                            value={Math.min(item.percentage, 100)}
                            className={cn(
                                "h-2",
                                item.status === "exceeded" && "[&>div]:bg-red-500",
                                item.status === "warning" && "[&>div]:bg-amber-500"
                            )}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}