import { cn } from "@/lib/utils";

export default function StatCard({ title, value, icon: Icon, trend, trendValue, variant = "default" }) {
    const variants = {
        default: "bg-card text-card-foreground",
        income: "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/50",
        expense: "bg-rose-50/50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/50",
        balance: "bg-primary text-primary-foreground"
    };

    const iconVariants = {
        default: "bg-muted text-muted-foreground",
        income: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
        expense: "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400",
        balance: "bg-background/20 text-primary-foreground"
    };

    const valueVariants = {
        default: "text-foreground",
        income: "text-emerald-700 dark:text-emerald-400",
        expense: "text-rose-700 dark:text-rose-400",
        balance: "text-primary-foreground"
    };

    return (
        <div className={cn(
            "rounded-2xl p-6 transition-all duration-300 hover:shadow-lg",
            "border border-border",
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
                        trend === "up"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
                    )}>
                        {trend === "up" ? "↑" : "↓"} {trendValue}
                    </span>
                )}
            </div>
            <p className={cn(
                "text-sm font-medium mb-1",
                variant === "balance" ? "text-primary-foreground/80" : "text-muted-foreground"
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