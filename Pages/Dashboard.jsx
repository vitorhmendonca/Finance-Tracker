import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format, startOfMonth, endOfMonth, isWithinInterval, subMonths } from "date-fns";
import { Wallet, TrendingUp, TrendingDown, Plus, ArrowUpRight, ArrowDownLeft, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import StatCard from "@/components/finance/StatCard";
import TransactionItem from "@/components/finance/TransactionItem";
import MonthSelector from "@/components/finance/MonthSelector";
import AddTransactionModal from "@/components/finance/AddTransactionModal";
import IncomeExpenseChart from "@/components/finance/IncomeExpenseChart";
import SpendingChart from "@/components/finance/SpendingChart";
import InsightsCard from "@/components/insights/InsightsCard";
import AdvisorPanel from "@/components/advisor/AdvisorPanel";
import NetWorthCard from "@/components/dashboard/NetWorthCard";
import BalanceHistoryChart from "@/components/dashboard/BalanceHistoryChart";
import BudgetAdherenceCard from "@/components/dashboard/BudgetAdherenceCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export default function Dashboard() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ["transactions"],
        queryFn: () => base44.entities.Transaction.list("-date"),
    });

    const { data: goals = [] } = useQuery({
        queryKey: ["goals"],
        queryFn: () => base44.entities.SavingsGoal.list("-created_date"),
    });

    const { data: budgets = [] } = useQuery({
        queryKey: ["budgets", format(currentDate, "yyyy-MM")],
        queryFn: () => base44.entities.Budget.filter({ month_year: format(currentDate, "yyyy-MM") }),
    });

    const { data: investments = [] } = useQuery({
        queryKey: ["investments"],
        queryFn: () => base44.entities.Investment.list("-created_date"),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Transaction.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            setIsAddModalOpen(false);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Transaction.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
        },
    });

    // Filter transactions for current month
    const monthlyTransactions = useMemo(() => {
        const start = startOfMonth(currentDate);
        const end = endOfMonth(currentDate);
        return transactions.filter(t =>
            isWithinInterval(new Date(t.date), { start, end })
        );
    }, [transactions, currentDate]);

    // Calculate totals
    const { totalIncome, totalExpenses, balance } = useMemo(() => {
        const income = monthlyTransactions
            .filter(t => t.type === "income")
            .reduce((sum, t) => sum + t.amount, 0);
        const expenses = monthlyTransactions
            .filter(t => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0);
        return {
            totalIncome: income,
            totalExpenses: expenses,
            balance: income - expenses
        };
    }, [monthlyTransactions]);

    // AI Advisor
    const [advisorRecommendations, setAdvisorRecommendations] = useState(null);
    const [isGettingAdvice, setIsGettingAdvice] = useState(false);

    const getAIRecommendations = async () => {
        setIsGettingAdvice(true);
        try {
            // Calculate historical trends
            const last3Months = [0, 1, 2].map(i => {
                const monthDate = subMonths(currentDate, i);
                const monthStart = startOfMonth(monthDate);
                const monthEnd = endOfMonth(monthDate);
                const monthTxns = transactions.filter(t =>
                    isWithinInterval(new Date(t.date), { start: monthStart, end: monthEnd })
                );
                return {
                    month: format(monthDate, "MMM yyyy"),
                    income: monthTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
                    expenses: monthTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0)
                };
            });

            const investmentValue = investments.reduce((sum, inv) => {
                const currentPrice = inv.current_price || inv.purchase_price;
                return sum + (inv.quantity * currentPrice);
            }, 0);

            const totalBalance = transactions.reduce((sum, t) => {
                return sum + (t.type === "income" ? t.amount : -t.amount);
            }, 0);

            const prompt = `You are a professional financial advisor with deep expertise in personal finance, investing, and budgeting. Analyze the following comprehensive financial data and provide 6-8 personalized, highly specific, and actionable recommendations.

CURRENT MONTH DATA:
- Monthly Income: $${totalIncome}
- Monthly Expenses: $${totalExpenses}
- Current Balance: $${balance}
- Savings Rate: ${totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(0) : 0}%

HISTORICAL TREND (Last 3 months):
${last3Months.map(m => `${m.month}: Income $${m.income}, Expenses $${m.expenses}, Savings $${m.income - m.expenses}`).join('\n')}

INVESTMENT PORTFOLIO:
- Total Investment Value: $${investmentValue}
- Total Liquid Balance: $${totalBalance}
- Net Worth: $${totalBalance + investmentValue}
- Number of Assets: ${investments.length}

SPENDING BY CATEGORY (This Month):
${JSON.stringify(monthlyTransactions
                .filter(t => t.type === "expense")
                .reduce((acc, t) => {
                    acc[t.category] = (acc[t.category] || 0) + t.amount;
                    return acc;
                }, {}))}

BUDGET ADHERENCE:
${budgets.map(b => {
                    const spent = monthlyTransactions
                        .filter(t => t.type === "expense" && t.category === b.category)
                        .reduce((sum, t) => sum + t.amount, 0);
                    return `${b.category}: $${spent.toFixed(0)}/$${b.monthly_limit} (${Math.round((spent / b.monthly_limit) * 100)}%)`;
                }).join('\n')}

SAVINGS GOALS:
${goals.filter(g => g.status === "active").map(g => {
                    const progress = (g.current_amount / g.target_amount) * 100;
                    return `${g.name}: $${g.current_amount}/$${g.target_amount} (${Math.round(progress)}%) - Target: ${g.target_date}`;
                }).join('\n')}

Based on this data, provide:
1. Historical spending trend analysis with specific insights
2. Budget adjustment recommendations based on actual spending patterns
3. Specific savings goal contribution suggestions tied to transaction patterns
4. Investment portfolio insights if applicable
5. Category-specific spending optimization tips
6. Proactive recommendations to improve financial health

Provide recommendations in JSON format with detailed, specific advice:
{
  "recommendations": [
    {
      "title": "Brief title",
      "recommendation": "Detailed, specific, actionable recommendation with numbers",
      "priority": "high" | "medium" | "low",
      "impact": "Expected positive impact with specific outcomes"
    }
  ]
}`;

            const response = await base44.integrations.Core.InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        recommendations: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    recommendation: { type: "string" },
                                    priority: { type: "string" },
                                    impact: { type: "string" }
                                }
                            }
                        }
                    }
                }
            });

            setAdvisorRecommendations(response.recommendations || []);
        } catch (error) {
            console.error("Failed to get AI recommendations:", error);
        } finally {
            setIsGettingAdvice(false);
        }
    };

    // Recent transactions (last 5)
    const recentTransactions = monthlyTransactions.slice(0, 5);

    // Generate insights
    const insights = useMemo(() => {
        const result = [];

        // Compare with last month
        const lastMonthStart = startOfMonth(subMonths(currentDate, 1));
        const lastMonthEnd = endOfMonth(subMonths(currentDate, 1));
        const lastMonthTransactions = transactions.filter(t =>
            isWithinInterval(new Date(t.date), { start: lastMonthStart, end: lastMonthEnd })
        );

        const lastMonthExpenses = lastMonthTransactions
            .filter(t => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0);

        if (lastMonthExpenses > 0) {
            const change = ((totalExpenses - lastMonthExpenses) / lastMonthExpenses) * 100;
            if (Math.abs(change) > 10) {
                result.push({
                    icon: change > 0 ? "warning" : "success",
                    variant: change > 0 ? "warning" : "success",
                    title: change > 0 ? "Spending Increased" : "Great Job!",
                    message: `You spent ${Math.abs(change).toFixed(0)}% ${change > 0 ? "more" : "less"} this month compared to last month.`
                });
            }
        }

        // Category-specific insights
        const categoryTotals = monthlyTransactions
            .filter(t => t.type === "expense")
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const topCategory = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a)[0];
        if (topCategory && totalExpenses > 0) {
            const percentage = (topCategory[1] / totalExpenses) * 100;
            if (percentage > 30) {
                result.push({
                    icon: "info",
                    variant: "info",
                    title: "Top Spending Category",
                    message: `${topCategory[0]} accounts for ${percentage.toFixed(0)}% of your spending ($${topCategory[1].toLocaleString()}).`
                });
            }
        }

        // Budget warnings
        budgets.forEach(budget => {
            const spent = categoryTotals[budget.category] || 0;
            const percentage = (spent / budget.monthly_limit) * 100;
            if (percentage > 90) {
                result.push({
                    icon: "warning",
                    variant: percentage > 100 ? "danger" : "warning",
                    title: `${budget.category} Budget ${percentage > 100 ? "Exceeded" : "Alert"}`,
                    message: percentage > 100
                        ? `You've exceeded your ${budget.category} budget by $${(spent - budget.monthly_limit).toFixed(0)}.`
                        : `You've used ${percentage.toFixed(0)}% of your ${budget.category} budget.`
                });
            }
        });

        // Savings goal insights
        const activeGoals = goals.filter(g => g.status === "active");
        activeGoals.forEach(goal => {
            const progress = (goal.current_amount / goal.target_amount) * 100;
            const remaining = goal.target_amount - goal.current_amount;
            const monthlyNeeded = remaining / Math.max(1, Math.ceil((new Date(goal.target_date) - new Date()) / (1000 * 60 * 60 * 24 * 30)));

            if (balance < monthlyNeeded && progress < 100) {
                result.push({
                    icon: "goal",
                    variant: "info",
                    title: `${goal.name} Goal`,
                    message: `Save $${monthlyNeeded.toFixed(0)}/month to reach your goal of $${goal.target_amount.toLocaleString()} by ${format(new Date(goal.target_date), "MMM yyyy")}.`
                });
            }
        });

        // Positive balance insight
        if (balance > 0 && totalIncome > 0) {
            const savingsRate = (balance / totalIncome) * 100;
            if (savingsRate > 20) {
                result.push({
                    icon: "success",
                    variant: "success",
                    title: "Excellent Savings!",
                    message: `You're saving ${savingsRate.toFixed(0)}% of your income this month. Keep it up!`
                });
            }
        }

        return result.slice(0, 4);
    }, [monthlyTransactions, transactions, currentDate, totalExpenses, totalIncome, balance, budgets, goals]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
            <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
                >
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-violet-900 dark:from-slate-100 dark:via-blue-100 dark:to-violet-100 bg-clip-text text-transparent">
                            Dashboard
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 mt-1 text-sm">Track your financial overview</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <MonthSelector currentDate={currentDate} onChange={setCurrentDate} />
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <Button
                                onClick={() => setIsAddModalOpen(true)}
                                className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white rounded-2xl h-10 px-5 shadow-lg shadow-blue-500/20 border-0"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Transaction
                            </Button>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Net Worth Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="mb-6"
                >
                    <NetWorthCard transactions={transactions} investments={investments} />
                </motion.div>

                {/* Stats Grid */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
                >
                    {isLoading ? (
                        <>
                            <Skeleton className="h-[140px] rounded-2xl" />
                            <Skeleton className="h-[140px] rounded-2xl" />
                            <Skeleton className="h-[140px] rounded-2xl" />
                            <Skeleton className="h-[140px] rounded-2xl" />
                        </>
                    ) : (
                        <>
                            <motion.div variants={item}>
                                <StatCard
                                    title="Current Balance"
                                    value={`$${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                                    icon={Wallet}
                                    variant="balance"
                                />
                            </motion.div>
                            <motion.div variants={item}>
                                <StatCard
                                    title="Total Income"
                                    value={`$${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                                    icon={ArrowDownLeft}
                                    variant="income"
                                    trend={totalIncome > 0 ? "up" : undefined}
                                    trendValue={totalIncome > 0 ? `${monthlyTransactions.filter(t => t.type === "income").length} transactions` : undefined}
                                />
                            </motion.div>
                            <motion.div variants={item}>
                                <StatCard
                                    title="Total Expenses"
                                    value={`$${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                                    icon={ArrowUpRight}
                                    variant="expense"
                                />
                            </motion.div>
                            <motion.div variants={item}>
                                <StatCard
                                    title="Savings Rate"
                                    value={totalIncome > 0 ? `${Math.round((balance / totalIncome) * 100)}%` : "0%"}
                                    icon={TrendingUp}
                                    variant="default"
                                />
                            </motion.div>
                        </>
                    )}
                </motion.div>

                {/* AI Advisor Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-6"
                >
                    <AdvisorPanel
                        recommendations={advisorRecommendations}
                        isLoading={isGettingAdvice}
                        onGetRecommendations={getAIRecommendations}
                    />
                </motion.div>

                {/* Insights Section */}
                {insights.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="mb-6"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Monthly Insights</h2>
                        </div>
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 md:grid-cols-2 gap-4"
                        >
                            {insights.map((insight, idx) => (
                                <motion.div key={idx} variants={item}>
                                    <InsightsCard insight={insight} />
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>
                )}

                {/* Active Goals Preview */}
                {goals.filter(g => g.status === "active").length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mb-6 bg-gradient-to-br from-blue-50/80 via-violet-50/50 to-purple-50/30 dark:from-blue-950/20 dark:via-violet-950/20 dark:to-purple-950/20 rounded-3xl border border-blue-100/50 dark:border-blue-900/30 p-6 backdrop-blur-sm"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-blue-500 text-white">
                                    <Target className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-blue-900">Savings Goals</h2>
                                    <p className="text-sm text-blue-700">{goals.filter(g => g.status === "active").length} active</p>
                                </div>
                            </div>
                            <Link to={createPageUrl("Goals")}>
                                <Button variant="outline" size="sm" className="border-blue-200 text-blue-700 hover:bg-blue-50">
                                    View All
                                </Button>
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {goals.filter(g => g.status === "active").slice(0, 2).map(goal => {
                                const progress = (goal.current_amount / goal.target_amount) * 100;
                                return (
                                    <div key={goal.id} className="bg-white rounded-xl p-4">
                                        <p className="font-medium text-slate-900 mb-2">{goal.name}</p>
                                        <div className="flex items-center justify-between text-sm mb-2">
                                            <span className="text-slate-600">${goal.current_amount.toLocaleString()}</span>
                                            <span className="text-slate-900 font-semibold">{Math.round(progress)}%</span>
                                        </div>
                                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-500 transition-all"
                                                style={{ width: `${Math.min(progress, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* Budget Adherence */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="mb-6"
                >
                    <BudgetAdherenceCard budgets={budgets} transactions={monthlyTransactions} />
                </motion.div>

                {/* Charts & Recent Transactions */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                >
                    {/* Balance History Chart */}
                    <motion.div variants={item} className="lg:col-span-2 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl border border-slate-200/50 dark:border-slate-700/50 p-6 shadow-xl shadow-blue-500/5">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Balance History</h2>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
                                <span className="text-sm text-slate-600 dark:text-slate-400">Cumulative Balance</span>
                            </div>
                        </div>
                        {isLoading ? (
                            <Skeleton className="h-[250px]" />
                        ) : (
                            <div className="h-[250px]">
                                <BalanceHistoryChart transactions={transactions} currentDate={currentDate} />
                            </div>
                        )}
                    </motion.div>

                    {/* Spending by Category */}
                    <motion.div variants={item} className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl border border-slate-200/50 dark:border-slate-700/50 p-6 shadow-xl shadow-violet-500/5">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-6">Spending by Category</h2>
                        {isLoading ? (
                            <Skeleton className="h-[200px]" />
                        ) : (
                            <SpendingChart transactions={monthlyTransactions} />
                        )}
                    </motion.div>
                </motion.div>

                {/* Recent Transactions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="mt-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl border border-slate-200/50 dark:border-slate-700/50 p-6 shadow-xl shadow-slate-500/5"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-slate-900">Recent Transactions</h2>
                        <Button variant="ghost" className="text-slate-500 hover:text-slate-900">
                            View All
                        </Button>
                    </div>

                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <Skeleton key={i} className="h-[72px] rounded-xl" />
                            ))}
                        </div>
                    ) : recentTransactions.length > 0 ? (
                        <div className="space-y-3">
                            {recentTransactions.map(transaction => (
                                <TransactionItem
                                    key={transaction.id}
                                    transaction={transaction}
                                    onDelete={(id) => deleteMutation.mutate(id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-400">
                            <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>No transactions yet</p>
                            <p className="text-sm">Add your first transaction to get started</p>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Add Transaction Modal */}
            <AddTransactionModal
                open={isAddModalOpen}
                onOpenChange={setIsAddModalOpen}
                onSubmit={(data) => createMutation.mutate(data)}
                isLoading={createMutation.isPending}
            />
        </div>
    );
}