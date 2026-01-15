import { cn } from "@/lib/utils";

export default function StatCard({ title, value, icon: Icon, trend, trendValue, variant = "default" }) {
    const variants = {
        default: "bg-white",
        income: "bg-gradient-to-br from-emerald-50 to-emerald-100/50",
        expense: "bg-gradient-to-br from-rose-50 to-rose-100/50",
        balance: "bg-gradient-to-br from-slate-900 to-slate-800 text-white"
    };

    const iconVariants = {
        default: "bg-slate-100 text-slate-600",
        income: "bg-emerald-500/10 text-emerald-600",
        expense: "bg-rose-500/10 text-rose-600",
        balance: "bg-white/10 text-white"
    };

    const valueVariants = {
        default: "text-slate-900",
        income: "text-emerald-700",
        expense: "text-rose-700",
        balance: "text-white"
    };

    return (
        <div className={cn(
            "rounded-2xl p-6 transition-all duration-300 hover:shadow-lg",
            "border border-slate-100",
            variants[variant]
        )}>
            <div className="flex items-start justify-between mb-4">
                <div className={cn(
                    "p-3 rounded-xl",
                    iconVariants[variant]
                )}>
                    <Icon className="w-5 h-5" />
                </div>
                {trend && (
                    <span className={cn(
                        "text-xs font-medium px-2 py-1 rounded-full",
                        trend === "up" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    )}>
                        {trend === "up" ? "↑" : "↓"} {trendValue}
                    </span>
                )}
            </div>
            <p className={cn(
                "text-sm font-medium mb-1",
                variant === "balance" ? "text-slate-300" : "text-slate-500"
            )}>
                {title}
            </p>
            <p className={cn(
                "text-3xl font-bold tracking-tight",
                valueVariants[variant]
            )}>
                {value}
            </p>
        </div>
    );
}