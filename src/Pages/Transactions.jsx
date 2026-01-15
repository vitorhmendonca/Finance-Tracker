import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { Search, Filter, Plus, Download, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TransactionItem from "@/components/finance/TransactionItem";
import MonthSelector from "@/components/finance/MonthSelector";
import AddTransactionModal from "@/components/finance/AddTransactionModal";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const allCategories = ["food", "transport", "rent", "utilities", "entertainment", "health", "education", "salary", "freelance", "investment", "other"];

export default function Transactions() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const queryClient = useQueryClient();

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ["transactions"],
        queryFn: () => base44.entities.Transaction.list("-date"),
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

    // Filter transactions
    const filteredTransactions = useMemo(() => {
        const start = startOfMonth(currentDate);
        const end = endOfMonth(currentDate);

        return transactions.filter(t => {
            // Month filter
            if (!isWithinInterval(new Date(t.date), { start, end })) return false;

            // Type filter
            if (typeFilter !== "all" && t.type !== typeFilter) return false;

            // Category filter
            if (categoryFilter !== "all" && t.category !== categoryFilter) return false;

            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                return (
                    t.category.toLowerCase().includes(query) ||
                    t.notes?.toLowerCase().includes(query)
                );
            }

            return true;
        });
    }, [transactions, currentDate, typeFilter, categoryFilter, searchQuery]);

    // Calculate totals
    const { totalIncome, totalExpenses } = useMemo(() => {
        const income = filteredTransactions
            .filter(t => t.type === "income")
            .reduce((sum, t) => sum + t.amount, 0);
        const expenses = filteredTransactions
            .filter(t => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0);
        return { totalIncome: income, totalExpenses: expenses };
    }, [filteredTransactions]);

    // Export to CSV
    const exportToCSV = () => {
        const headers = ["Date", "Type", "Category", "Amount", "Notes"];
        const rows = filteredTransactions.map(t => [
            format(new Date(t.date), "yyyy-MM-dd"),
            t.type,
            t.category,
            t.amount,
            t.notes || ""
        ]);

        const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `transactions-${format(currentDate, "yyyy-MM")}.csv`;
        a.click();
    };

    // Group transactions by date
    const groupedTransactions = useMemo(() => {
        const groups = {};
        filteredTransactions.forEach(t => {
            const dateKey = format(new Date(t.date), "yyyy-MM-dd");
            if (!groups[dateKey]) {
                groups[dateKey] = [];
            }
            groups[dateKey].push(t);
        });
        return groups;
    }, [filteredTransactions]);

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-5xl mx-auto p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Transactions</h1>
                        <p className="text-muted-foreground mt-1">Manage your income and expenses</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={exportToCSV}
                            className="rounded-xl border-border text-foreground hover:bg-accent"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                        <Button
                            onClick={() => setIsAddModalOpen(true)}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add
                        </Button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl p-5 border border-emerald-100 dark:border-emerald-900/50">
                        <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium mb-1">Income</p>
                        <p className="text-2xl font-bold text-emerald-800 dark:text-emerald-300">
                            +${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                    <div className="bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl p-5 border border-rose-100 dark:border-rose-900/50">
                        <p className="text-sm text-rose-700 dark:text-rose-400 font-medium mb-1">Expenses</p>
                        <p className="text-2xl font-bold text-rose-800 dark:text-rose-300">
                            -${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-card rounded-2xl border border-border p-4 mb-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <MonthSelector currentDate={currentDate} onChange={setCurrentDate} />

                        <div className="flex-1 flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search transactions..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 border-input bg-background text-foreground"
                                />
                            </div>

                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger className="w-full sm:w-[140px] border-input bg-background text-foreground">
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="income">Income</SelectItem>
                                    <SelectItem value="expense">Expense</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                <SelectTrigger className="w-full sm:w-[160px] border-input bg-background text-foreground">
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    {allCategories.map(cat => (
                                        <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Transactions List */}
                <div className="space-y-6">
                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map(i => (
                                <Skeleton key={i} className="h-[72px] rounded-xl" />
                            ))}
                        </div>
                    ) : Object.keys(groupedTransactions).length > 0 ? (
                        Object.entries(groupedTransactions).map(([date, dayTransactions]) => (
                            <div key={date}>
                                <div className="flex items-center gap-3 mb-3">
                                    <h3 className="text-sm font-medium text-muted-foreground">
                                        {format(new Date(date), "EEEE, MMMM d")}
                                    </h3>
                                    <div className="flex-1 h-px bg-border" />
                                </div>
                                <div className="space-y-2">
                                    {dayTransactions.map(transaction => (
                                        <TransactionItem
                                            key={transaction.id}
                                            transaction={transaction}
                                            onDelete={(id) => deleteMutation.mutate(id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-16 text-muted-foreground">
                            <Wallet className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No transactions found</p>
                            <p className="text-sm mt-1">Try adjusting your filters or add a new transaction</p>
                            <Button
                                onClick={() => setIsAddModalOpen(true)}
                                className="mt-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Transaction
                            </Button>
                        </div>
                    )}
                </div>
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