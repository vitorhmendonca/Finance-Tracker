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
    blue: "border-slate-200",
    green: "border-emerald-200",
    slate: "border-slate-300",
    orange: "border-orange-200",
    pink: "border-pink-200",
    red: "border-red-200"
};

export default function GoalCard({ goal, onEdit, onDelete, onAddContribution }) {
    const progress = (goal.current_amount / goal.target_amount) * 100;
    const daysLeft = differenceInDays(new Date(goal.target_date), new Date());
    const isCompleted = goal.status === "completed" || progress >= 100;
    const isPaused = goal.status === "paused";

    return (
        <div className={cn(
            "group relative bg-white rounded-2xl border p-6 transition-all duration-300 hover:shadow-lg",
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
                        <h3 className="font-semibold text-slate-900 text-lg">{goal.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            {isPaused ? (
                                <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                    <Pause className="w-3 h-3" />
                                    Paused
                                </span>
                            ) : isCompleted ? (
                                <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                    <Check className="w-3 h-3" />
                                    Completed
                                </span>
                            ) : daysLeft < 30 && daysLeft >= 0 ? (
                                <span className="flex items-center gap-1 text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                                    <Calendar className="w-3 h-3" />
                                    {daysLeft} days left
                                </span>
                            ) : daysLeft < 0 ? (
                                <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                                    Overdue
                                </span>
                            ) : (
                                <span className="text-xs text-slate-500">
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
                        <Pencil className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onDelete?.(goal.id)}
                    >
                        <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                    </Button>
                </div>
            </div>

            {/* Progress */}
            <div className="space-y-2 mb-4">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-2xl font-bold text-slate-900">
                            ${goal.current_amount.toLocaleString()}
                        </p>
                        <p className="text-sm text-slate-500">
                            of ${goal.target_amount.toLocaleString()} goal
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-slate-900">{Math.min(Math.round(progress), 100)}%</p>
                        <p className="text-sm text-slate-500">complete</p>
                    </div>
                </div>
                <Progress value={Math.min(progress, 100)} className="h-3" />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-50 rounded-xl p-3">
                    <p className="text-xs text-slate-500 mb-1">Remaining</p>
                    <p className="text-lg font-semibold text-slate-900">
                        ${Math.max(goal.target_amount - goal.current_amount, 0).toLocaleString()}
                    </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                    <p className="text-xs text-slate-500 mb-1">Per Month</p>
                    <p className="text-lg font-semibold text-slate-900">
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