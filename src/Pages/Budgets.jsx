import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { Plus, PiggyBank, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import BudgetCard from "@/components/budget/BudgetCard";
import BudgetModal from "@/components/budget/BudgetModal";
import MonthSelector from "@/components/finance/MonthSelector";

export default function Budgets() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [notes, setNotes] = useState("");
  const queryClient = useQueryClient();

  const monthYear = format(currentDate, "yyyy-MM");

  const { data: budgets = [], isLoading: budgetsLoading } = useQuery({
    queryKey: ["budgets", monthYear],
    queryFn: () => base44.entities.Budget.filter({ month_year: monthYear }),
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => base44.entities.Transaction.list("-date"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Budget.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      setIsBudgetModalOpen(false);
      setEditingBudget(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Budget.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      setIsBudgetModalOpen(false);
      setEditingBudget(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Budget.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });

  // Calculate spending per category for current month
  const categorySpending = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);

    const monthTransactions = transactions.filter(t =>
      t.type === "expense" && isWithinInterval(new Date(t.date), { start, end })
    );

    const spending = {};
    monthTransactions.forEach(t => {
      spending[t.category] = (spending[t.category] || 0) + t.amount;
    });

    return spending;
  }, [transactions, currentDate]);

  const handleCreateOrUpdate = (idOrData, data) => {
    if (typeof idOrData === "string") {
      updateMutation.mutate({ id: idOrData, data });
    } else {
      createMutation.mutate(idOrData);
    }
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setIsBudgetModalOpen(true);
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.monthly_limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (categorySpending[b.category] || 0), 0);
  const budgetsOverLimit = budgets.filter(b => categorySpending[b.category] > b.monthly_limit).length;

  const isLoading = budgetsLoading || transactionsLoading;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Budgets</h1>
            <p className="text-muted-foreground mt-1">Set and track spending limits</p>
          </div>
          <div className="flex items-center gap-3">
            <MonthSelector currentDate={currentDate} onChange={setCurrentDate} />
            <Button
              onClick={() => {
                setEditingBudget(null);
                setIsBudgetModalOpen(true);
              }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              Set Budget
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-2xl p-6">
            <p className="text-sm text-slate-300 font-medium mb-1">Total Budget</p>
            <p className="text-3xl font-bold">${totalBudget.toLocaleString()}</p>
          </div>
          <div className="bg-slate-100/50 dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
            <p className="text-sm text-muted-foreground font-medium mb-1">Total Spent</p>
            <p className="text-3xl font-bold text-foreground">${totalSpent.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% of budget
            </p>
          </div>
          <div className={`rounded-2xl p-6 border ${budgetsOverLimit > 0
            ? "bg-rose-50/50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/50"
            : "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/50"
            }`}>
            <p className={`text-sm font-medium mb-1 ${budgetsOverLimit > 0 ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"
              }`}>
              Over Budget
            </p>
            <p className={`text-3xl font-bold ${budgetsOverLimit > 0 ? "text-rose-800 dark:text-rose-300" : "text-emerald-800 dark:text-emerald-300"
              }`}>
              {budgetsOverLimit}
            </p>
            <p className={`text-xs mt-1 ${budgetsOverLimit > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
              }`}>
              {budgetsOverLimit > 0 ? "categories need attention" : "all categories on track"}
            </p>
          </div>
        </div>

        {/* Notes Section */}
        <div className="bg-card rounded-2xl border border-border p-6 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold text-foreground">Notes for {format(currentDate, "MMMM yyyy")}</h2>
          </div>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes about your budget plans, goals, or observations for this month..."
            className="min-h-[120px] resize-none bg-background text-foreground border-input"
          />
        </div>

        {/* Budgets Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-[280px] rounded-2xl" />
            ))}
          </div>
        ) : budgets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgets.map((budget) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                spent={categorySpending[budget.category] || 0}
                onEdit={handleEdit}
                onDelete={(id) => deleteMutation.mutate(id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-card rounded-2xl border border-border">
            <PiggyBank className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-lg font-medium text-foreground mb-2">No budgets set for this month</p>
            <p className="text-muted-foreground mb-6">Create budgets to track your spending limits</p>
            <Button
              onClick={() => setIsBudgetModalOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              Set Your First Budget
            </Button>
          </div>
        )}
      </div>

      {/* Budget Modal */}
      <BudgetModal
        open={isBudgetModalOpen}
        onOpenChange={setIsBudgetModalOpen}
        budget={editingBudget}
        monthYear={monthYear}
        onSubmit={handleCreateOrUpdate}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}