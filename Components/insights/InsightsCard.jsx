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
    warning: "bg-amber-50 border-amber-200 text-amber-900",
    success: "bg-emerald-50 border-emerald-200 text-emerald-900",
    info: "bg-blue-50 border-blue-200 text-blue-900",
    danger: "bg-rose-50 border-rose-200 text-rose-900",
    neutral: "bg-slate-50 border-slate-200 text-slate-900"
};

const iconStyles = {
    warning: "bg-amber-100 text-amber-600",
    success: "bg-emerald-100 text-emerald-600",
    info: "bg-blue-100 text-blue-600",
    danger: "bg-rose-100 text-rose-600",
    neutral: "bg-slate-100 text-slate-600"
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