import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Bitcoin, Building2, PieChart, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const assetIcons = {
    stock: Building2,
    bond: PieChart,
    crypto: Bitcoin,
    etf: PieChart,
    mutual_fund: PieChart,
    real_estate: Building2,
    cdb: PieChart,
    other: PieChart
};

const assetColors = {
    stock: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
    bond: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
    crypto: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
    etf: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800",
    mutual_fund: "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800",
    real_estate: "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800",
    cdb: "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-300 dark:border-cyan-800",
    other: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600"
};

export default function InvestmentCard({ investment, onEdit, onDelete, onRefresh }) {
    const Icon = assetIcons[investment.asset_type] || PieChart;
    const totalCost = investment.quantity * investment.purchase_price;
    const currentValue = investment.quantity * (investment.current_price || investment.purchase_price);
    const gainLoss = currentValue - totalCost;
    const gainLossPercent = (gainLoss / totalCost) * 100;
    const isGain = gainLoss >= 0;

    return (
        <div className="group bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-6 hover:shadow-lg transition-all">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                    <div className={cn(
                        "p-3 rounded-xl border",
                        assetColors[investment.asset_type] || assetColors.other
                    )}>
                        <Icon className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-lg">
                            {investment.asset_name}
                        </h3>
                        <Badge variant="secondary" className={cn("mt-1 capitalize", assetColors[investment.asset_type])}>
                            {investment.asset_type.replace(/_/g, ' ')}
                        </Badge>
                    </div>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit?.(investment)}>
                        <Pencil className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDelete?.(investment.id)}>
                        <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                    </Button>
                </div>
            </div>

            {/* Values */}
            <div className="space-y-3 mb-4">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Current Value</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                            ${currentValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                    <div className={cn(
                        "flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-semibold",
                        isGain ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
                    )}>
                        {isGain ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        {isGain ? "+" : ""}{gainLossPercent.toFixed(2)}%
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                        <p className="text-slate-500 dark:text-slate-400">Total Cost</p>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                            ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                    <div>
                        <p className="text-slate-500 dark:text-slate-400">Gain/Loss</p>
                        <p className={cn(
                            "font-semibold",
                            isGain ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                        )}>
                            {isGain ? "+" : ""}${Math.abs(gainLoss).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Details */}
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3 space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Quantity</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{investment.quantity}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Purchase Price</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">${investment.purchase_price.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Current Price</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                        ${(investment.current_price || investment.purchase_price).toLocaleString()}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Purchase Date</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                        {format(new Date(investment.purchase_date), "MMM d, yyyy")}
                    </span>
                </div>
            </div>

            {investment.notes && (
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 italic">{investment.notes}</p>
            )}

            {onRefresh && (
                <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-3"
                    onClick={() => onRefresh(investment)}
                >
                    Refresh Price
                </Button>
            )}
        </div>
    );
}