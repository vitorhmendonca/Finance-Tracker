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
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Budgets</h1>
            <p className="text-slate-500 mt-1">Set and track spending limits</p>
          </div>
          <div className="flex items-center gap-3">
            <MonthSelector currentDate={currentDate} onChange={setCurrentDate} />
            <Button
              onClick={() => {
                setEditingBudget(null);
                setIsBudgetModalOpen(true);
              }}
              className="bg-slate-900 hover:bg-slate-800 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              Set Budget
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6">
            <p className="text-sm text-slate-300 font-medium mb-1">Total Budget</p>
            <p className="text-3xl font-bold">${totalBudget.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-br from-slate-100 to-slate-200/50 rounded-2xl p-6 border border-slate-200">
            <p className="text-sm text-slate-700 font-medium mb-1">Total Spent</p>
            <p className="text-3xl font-bold text-slate-800">${totalSpent.toLocaleString()}</p>
            <p className="text-xs text-slate-600 mt-1">
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% of budget
            </p>
          </div>
          <div className={`rounded-2xl p-6 border ${budgetsOverLimit > 0
              ? "bg-gradient-to-br from-rose-50 to-rose-100/50 border-rose-100"
              : "bg-gradient-to-br from-emerald-50 to-emerald-100/50 border-emerald-100"
            }`}>
            <p className={`text-sm font-medium mb-1 ${budgetsOverLimit > 0 ? "text-rose-700" : "text-emerald-700"
              }`}>
              Over Budget
            </p>
            <p className={`text-3xl font-bold ${budgetsOverLimit > 0 ? "text-rose-800" : "text-emerald-800"
              }`}>
              {budgetsOverLimit}
            </p>
            <p className={`text-xs mt-1 ${budgetsOverLimit > 0 ? "text-rose-600" : "text-emerald-600"
              }`}>
              {budgetsOverLimit > 0 ? "categories need attention" : "all categories on track"}
            </p>
          </div>
        </div>

        {/* Notes Section */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-900">Notes for {format(currentDate, "MMMM yyyy")}</h2>
          </div>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes about your budget plans, goals, or observations for this month..."
            className="min-h-[120px] resize-none"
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
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
            <PiggyBank className="w-16 h-16 mx-auto mb-4 text-slate-300" />
            <p className="text-lg font-medium text-slate-900 mb-2">No budgets set for this month</p>
            <p className="text-slate-500 mb-6">Create budgets to track your spending limits</p>
            <Button
              onClick={() => setIsBudgetModalOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 rounded-xl"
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