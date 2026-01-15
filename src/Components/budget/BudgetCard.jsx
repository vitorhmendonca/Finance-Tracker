import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle2, TrendingUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryBadge from "../finance/CategoryBadge";

export default function BudgetCard({ budget, spent = 0, onEdit, onDelete }) {
    const percentage = (spent / budget.monthly_limit) * 100;
    const remaining = Math.max(budget.monthly_limit - spent, 0);
    const isOverBudget = percentage > 100;
    const isWarning = percentage > 80 && percentage <= 100;
    const isOnTrack = percentage <= 80;

    return (
        <div className="group bg-card rounded-2xl border border-border p-6 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <CategoryBadge category={budget.category} showLabel={false} size="large" />
                    <div>
                        <h3 className="font-semibold text-foreground capitalize">{budget.category}</h3>
                        <p className="text-sm text-muted-foreground">Monthly limit: ${budget.monthly_limit.toLocaleString()}</p>
                    </div>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onEdit?.(budget)}
                    >
                        <Pencil className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onDelete?.(budget.id)}
                    >
                        <Trash2 className="w-4 h-4 text-muted-foreground hover:text-rose-500" />
                    </Button>
                </div>
            </div>

            {/* Progress */}
            <div className="space-y-2 mb-4">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-2xl font-bold text-foreground">
                            ${spent.toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">spent</p>
                    </div>
                    <div className="text-right">
                        <p className={cn(
                            "text-2xl font-bold",
                            isOverBudget ? "text-rose-600 dark:text-rose-400" : isWarning ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
                        )}>
                            {Math.round(percentage)}%
                        </p>
                        <p className="text-sm text-muted-foreground">of budget</p>
                    </div>
                </div>
                <Progress
                    value={Math.min(percentage, 100)}
                    className={cn(
                        "h-2",
                        isOverBudget && "[&>div]:bg-rose-500",
                        isWarning && "[&>div]:bg-amber-500"
                    )}
                />
            </div>

            {/* Status */}
            <div className={cn(
                "flex items-center gap-2 text-sm rounded-lg p-3",
                isOverBudget ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300" :
                    isWarning ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" :
                        "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
            )}>
                {isOverBudget ? (
                    <>
                        <AlertCircle className="w-4 h-4" />
                        <span className="font-medium">Over budget by ${(spent - budget.monthly_limit).toLocaleString()}</span>
                    </>
                ) : isWarning ? (
                    <>
                        <TrendingUp className="w-4 h-4" />
                        <span className="font-medium">${remaining.toLocaleString()} remaining (watch spending)</span>
                    </>
                ) : (
                    <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="font-medium">${remaining.toLocaleString()} remaining</span>
                    </>
                )}
            </div>
        </div>
    );
}