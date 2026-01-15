import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import CategoryBadge from "./CategoryBadge";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TransactionItem({ transaction, onDelete }) {
    const isIncome = transaction.type === "income";

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.01, x: 4 }}
            className="group flex items-center gap-4 p-4 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200"
        >
            <CategoryBadge category={transaction.category} showLabel={false} size="default" />

            <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 capitalize truncate">
                    {transaction.category}
                </p>
                <p className="text-sm text-slate-500 truncate">
                    {transaction.notes || format(new Date(transaction.date), "MMM d, yyyy")}
                </p>
            </div>

            <div className="text-right">
                <p className={cn(
                    "font-semibold text-lg tabular-nums",
                    isIncome ? "text-emerald-600" : "text-slate-900"
                )}>
                    {isIncome ? "+" : "-"}${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-slate-400">
                    {format(new Date(transaction.date), "MMM d")}
                </p>
            </div>

            {onDelete && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        onClick={() => onDelete(transaction.id)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </motion.div>
            )}
        </motion.div>
    );
}