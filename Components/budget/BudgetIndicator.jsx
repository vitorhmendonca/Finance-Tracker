import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function BudgetIndicator({ category, spent, budget, compact = false }) {
    if (!budget) return null;

    const percentage = (spent / budget.monthly_limit) * 100;
    const isOverBudget = percentage > 100;
    const isWarning = percentage > 80 && percentage <= 100;

    if (compact) {
        return (
            <div className="mt-2">
                <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">Budget: ${budget.monthly_limit}</span>
                    <span className={cn(
                        "font-medium",
                        isOverBudget ? "text-rose-600" : isWarning ? "text-amber-600" : "text-slate-600"
                    )}>
                        {Math.round(percentage)}%
                    </span>
                </div>
                <Progress
                    value={Math.min(percentage, 100)}
                    className={cn(
                        "h-1",
                        isOverBudget && "[&>div]:bg-rose-500",
                        isWarning && "[&>div]:bg-amber-500"
                    )}
                />
            </div>
        );
    }

    return (
        <div className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm",
            isOverBudget ? "bg-rose-50 text-rose-700" :
                isWarning ? "bg-amber-50 text-amber-700" :
                    "bg-slate-50 text-slate-600"
        )}>
            {(isOverBudget || isWarning) && <AlertCircle className="w-4 h-4" />}
            <span className="font-medium">
                {isOverBudget ? (
                    `Over budget by $${(spent - budget.monthly_limit).toLocaleString()}`
                ) : (
                    `$${(budget.monthly_limit - spent).toLocaleString()} left of $${budget.monthly_limit.toLocaleString()}`
                )}
            </span>
        </div>
    );
}