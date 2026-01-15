import { cn } from "@/lib/utils";
import {
    Utensils, Car, Home, Zap, Film, Heart, GraduationCap,
    Briefcase, PiggyBank, TrendingUp, MoreHorizontal
} from "lucide-react";

const categoryConfig = {
    food: { icon: Utensils, color: "bg-orange-100 text-orange-700 border-orange-200" },
    transport: { icon: Car, color: "bg-blue-100 text-blue-700 border-blue-200" },
    rent: { icon: Home, color: "bg-purple-100 text-purple-700 border-purple-200" },
    utilities: { icon: Zap, color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
    entertainment: { icon: Film, color: "bg-pink-100 text-pink-700 border-pink-200" },
    health: { icon: Heart, color: "bg-red-100 text-red-700 border-red-200" },
    education: { icon: GraduationCap, color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
    salary: { icon: Briefcase, color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
    freelance: { icon: PiggyBank, color: "bg-teal-100 text-teal-700 border-teal-200" },
    investment: { icon: TrendingUp, color: "bg-cyan-100 text-cyan-700 border-cyan-200" },
    other: { icon: MoreHorizontal, color: "bg-slate-100 text-slate-700 border-slate-200" }
};

export default function CategoryBadge({ category, showLabel = true, size = "default" }) {
    const config = categoryConfig[category] || categoryConfig.other;
    const Icon = config.icon;

    const sizes = {
        small: "p-1.5",
        default: "p-2",
        large: "p-3"
    };

    const iconSizes = {
        small: "w-3 h-3",
        default: "w-4 h-4",
        large: "w-5 h-5"
    };

    if (!showLabel) {
        return (
            <div className={cn(
                "rounded-xl border",
                sizes[size],
                config.color
            )}>
                <Icon className={iconSizes[size]} />
            </div>
        );
    }

    return (
        <div className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium capitalize",
            config.color
        )}>
            <Icon className="w-3.5 h-3.5" />
            {category}
        </div>
    );
}

export { categoryConfig };