import { cn } from "@/lib/utils";
import {
    TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
    Lightbulb, Target, Zap
} from "lucide-react";

const iconMap = {
    warning: AlertTriangle,
    success: CheckCircle,
    info: Lightbulb,
    goal: Target,
    trend: TrendingUp
};

const variantStyles = {
    warning: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-100",
    success: "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-100",
    info: "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 text-blue-900 dark:text-blue-100",
    danger: "bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50 text-rose-900 dark:text-rose-100",
    neutral: "bg-muted border-border text-foreground"
};

const iconStyles = {
    warning: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
    success: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
    info: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
    danger: "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400",
    neutral: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
};

export default function InsightsCard({ insight }) {
    const Icon = iconMap[insight.icon] || Zap;

    return (
        <div className={cn(
            "rounded-xl border p-4 transition-all hover:shadow-sm",
            variantStyles[insight.variant] || variantStyles.neutral
        )}>
            <div className="flex gap-3">
                <div className={cn(
                    "p-2 rounded-lg h-fit",
                    iconStyles[insight.variant] || iconStyles.neutral
                )}>
                    <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                    <h4 className="font-semibold mb-1">{insight.title}</h4>
                    <p className="text-sm opacity-90 leading-relaxed">{insight.message}</p>
                    {insight.action && (
                        <button className="text-sm font-medium mt-2 underline hover:no-underline">
                            {insight.action}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}