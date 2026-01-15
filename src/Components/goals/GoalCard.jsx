import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Target, Calendar, TrendingUp, Check, Pause, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const colorMap = {
    blue: "from-slate-500 to-slate-600",
    green: "from-emerald-500 to-emerald-600",
    slate: "from-slate-600 to-slate-700",
    orange: "from-orange-500 to-orange-600",
    pink: "from-pink-500 to-pink-600",
    red: "from-red-500 to-red-600"
};

const colorBorder = {
    blue: "border-slate-200 dark:border-slate-700",
    green: "border-emerald-200 dark:border-emerald-800",
    slate: "border-slate-300 dark:border-slate-700",
    orange: "border-orange-200 dark:border-orange-800",
    pink: "border-pink-200 dark:border-pink-800",
    red: "border-red-200 dark:border-red-800"
};

export default function GoalCard({ goal, onEdit, onDelete, onAddContribution }) {
    const progress = (goal.current_amount / goal.target_amount) * 100;
    const daysLeft = differenceInDays(new Date(goal.target_date), new Date());
    const isCompleted = goal.status === "completed" || progress >= 100;
    const isPaused = goal.status === "paused";

    return (
        <div className={cn(
            "group relative bg-card rounded-2xl border p-6 transition-all duration-300 hover:shadow-lg",
            colorBorder[goal.color] || colorBorder.blue
        )}>
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                    <div className={cn(
                        "p-3 rounded-xl bg-gradient-to-br text-white",
                        colorMap[goal.color] || colorMap.blue
                    )}>
                        {isCompleted ? <Check className="w-5 h-5" /> : <Target className="w-5 h-5" />}
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground text-lg">{goal.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            {isPaused ? (
                                <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded-full">
                                    <Pause className="w-3 h-3" />
                                    Paused
                                </span>
                            ) : isCompleted ? (
                                <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full">
                                    <Check className="w-3 h-3" />
                                    Completed
                                </span>
                            ) : daysLeft < 30 && daysLeft >= 0 ? (
                                <span className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 px-2 py-0.5 rounded-full">
                                    <Calendar className="w-3 h-3" />
                                    {daysLeft} days left
                                </span>
                            ) : daysLeft < 0 ? (
                                <span className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded-full">
                                    Overdue
                                </span>
                            ) : (
                                <span className="text-xs text-muted-foreground">
                                    {format(new Date(goal.target_date), "MMM d, yyyy")}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onEdit?.(goal)}
                    >
                        <Pencil className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onDelete?.(goal.id)}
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
                            ${goal.current_amount.toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            of ${goal.target_amount.toLocaleString()} goal
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-foreground">{Math.min(Math.round(progress), 100)}%</p>
                        <p className="text-sm text-muted-foreground">complete</p>
                    </div>
                </div>
                <Progress value={Math.min(progress, 100)} className="h-3" />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-muted/50 rounded-xl p-3">
                    <p className="text-xs text-muted-foreground mb-1">Remaining</p>
                    <p className="text-lg font-semibold text-foreground">
                        ${Math.max(goal.target_amount - goal.current_amount, 0).toLocaleString()}
                    </p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3">
                    <p className="text-xs text-muted-foreground mb-1">Per Month</p>
                    <p className="text-lg font-semibold text-foreground">
                        ${daysLeft > 0 ? Math.ceil((goal.target_amount - goal.current_amount) / (daysLeft / 30)) : 0}
                    </p>
                </div>
            </div>

            {/* Add Contribution Button */}
            {!isCompleted && !isPaused && (
                <Button
                    onClick={() => onAddContribution?.(goal)}
                    className={cn(
                        "w-full rounded-xl bg-gradient-to-r text-white",
                        colorMap[goal.color] || colorMap.blue
                    )}
                >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Add Contribution
                </Button>
            )}
        </div>
    );
}