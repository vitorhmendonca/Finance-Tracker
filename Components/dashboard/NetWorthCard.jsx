import { TrendingUp, Wallet, PieChart } from "lucide-react";
import { useMemo } from "react";
import { motion } from "framer-motion";

export default function NetWorthCard({ transactions, investments }) {
    const stats = useMemo(() => {
        // Calculate total balance from all transactions
        const totalBalance = transactions.reduce((sum, t) => {
            return sum + (t.type === "income" ? t.amount : -t.amount);
        }, 0);

        // Calculate investment value
        const investmentValue = investments.reduce((sum, inv) => {
            const currentPrice = inv.current_price || inv.purchase_price;
            return sum + (inv.quantity * currentPrice);
        }, 0);

        // Net worth
        const netWorth = totalBalance + investmentValue;

        return { totalBalance, investmentValue, netWorth };
    }, [transactions, investments]);

    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            className="bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 text-white rounded-3xl p-8 relative overflow-hidden shadow-2xl shadow-slate-500/20"
        >
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-500/10 rounded-full blur-3xl -ml-32 -mb-32" />
            <div className="relative">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 mb-4"
                >
                    <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                        <TrendingUp className="w-5 h-5" />
                    </motion.div>
                    <p className="text-sm font-medium text-slate-100">Total Net Worth</p>
                </motion.div>
                <motion.p
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="text-5xl font-bold mb-8 tabular-nums"
                >
                    ${stats.netWorth.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </motion.p>

                <div className="grid grid-cols-2 gap-4">
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <Wallet className="w-4 h-4 text-slate-200" />
                            <p className="text-xs text-slate-200">Cash Balance</p>
                        </div>
                        <p className="text-xl font-bold tabular-nums">
                            ${stats.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                        </p>
                    </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <PieChart className="w-4 h-4 text-emerald-200" />
                            <p className="text-xs text-emerald-200">Investments</p>
                        </div>
                        <p className="text-xl font-bold tabular-nums">
                            ${stats.investmentValue.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                        </p>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
}