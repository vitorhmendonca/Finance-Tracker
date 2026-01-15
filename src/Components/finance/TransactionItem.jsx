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
            className="group flex items-center gap-4 p-4 rounded-2xl bg-card backdrop-blur-sm border border-border hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200"
        >
            <CategoryBadge category={transaction.category} showLabel={false} size="default" />

            <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground capitalize truncate">
                    {transaction.category}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                    {transaction.notes || format(new Date(transaction.date), "MMM d, yyyy")}
                </p>
            </div>

            <div className="text-right">
                <p className={cn(
                    "font-semibold text-lg tabular-nums",
                    isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                )}>
                    {isIncome ? "+" : "-"}${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground">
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
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => onDelete(transaction.id)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </motion.div>
            )}
        </motion.div>
    );
}