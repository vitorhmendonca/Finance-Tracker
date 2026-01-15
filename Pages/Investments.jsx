import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Plus, TrendingUp, PieChart, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import InvestmentCard from "@/components/investments/InvestmentCard";
import InvestmentModal from "@/components/investments/InvestmentModal";
import InvestmentPerformanceChart from "@/components/investments/InvestmentPerformanceChart";
import { toast } from "sonner";

export default function Investments() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingInvestment, setEditingInvestment] = useState(null);
    const queryClient = useQueryClient();

    const { data: investments = [], isLoading } = useQuery({
        queryKey: ["investments"],
        queryFn: () => base44.entities.Investment.list("-created_date"),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Investment.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["investments"] });
            setIsModalOpen(false);
            setEditingInvestment(null);
            toast.success("Investment added successfully");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Investment.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["investments"] });
            setIsModalOpen(false);
            setEditingInvestment(null);
            toast.success("Investment updated successfully");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Investment.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["investments"] });
            toast.success("Investment deleted");
        },
    });

    const refreshPriceMutation = useMutation({
        mutationFn: async (investment) => {
            // Simulate price refresh - in real app, call market data API
            const change = (Math.random() - 0.5) * 0.1; // -5% to +5%
            const newPrice = investment.purchase_price * (1 + change);
            return base44.entities.Investment.update(investment.id, {
                ...investment,
                current_price: newPrice,
                last_updated: new Date().toISOString()
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["investments"] });
            toast.success("Price updated");
        },
    });

    const handleCreateOrUpdate = (idOrData, data) => {
        if (typeof idOrData === "string") {
            updateMutation.mutate({ id: idOrData, data });
        } else {
            createMutation.mutate(idOrData);
        }
    };

    const handleEdit = (investment) => {
        setEditingInvestment(investment);
        setIsModalOpen(true);
    };

    // Calculate portfolio stats
    const stats = useMemo(() => {
        const totalCost = investments.reduce((sum, inv) => sum + (inv.quantity * inv.purchase_price), 0);
        const totalValue = investments.reduce((sum, inv) => {
            const currentPrice = inv.current_price || inv.purchase_price;
            return sum + (inv.quantity * currentPrice);
        }, 0);
        const totalGainLoss = totalValue - totalCost;
        const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

        // Group by asset type
        const byType = investments.reduce((acc, inv) => {
            if (!acc[inv.asset_type]) {
                acc[inv.asset_type] = { count: 0, value: 0 };
            }
            const currentPrice = inv.current_price || inv.purchase_price;
            acc[inv.asset_type].count++;
            acc[inv.asset_type].value += inv.quantity * currentPrice;
            return acc;
        }, {});

        return { totalCost, totalValue, totalGainLoss, totalGainLossPercent, byType };
    }, [investments]);

    const isGain = stats.totalGainLoss >= 0;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            <div className="max-w-7xl mx-auto p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-slate-100">Investment Portfolio</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Track your investments and performance</p>
                    </div>
                    <Button
                        onClick={() => {
                            setEditingInvestment(null);
                            setIsModalOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 rounded-xl"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Investment
                    </Button>
                </div>

                {/* Portfolio Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-700 text-white rounded-2xl p-6">
                        <p className="text-sm text-slate-300 font-medium mb-1">Total Value</p>
                        <p className="text-3xl font-bold">${stats.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">Total Cost</p>
                        <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                            ${stats.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                    </div>

                    <div className={`rounded-2xl p-6 border ${isGain
                            ? "bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-800/20 border-emerald-100 dark:border-emerald-700/50"
                            : "bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/20 border-rose-100 dark:border-rose-700/50"
                        }`}>
                        <p className={`text-sm font-medium mb-1 ${isGain ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>
                            Total Gain/Loss
                        </p>
                        <p className={`text-3xl font-bold ${isGain ? "text-emerald-800 dark:text-emerald-200" : "text-rose-800 dark:text-rose-200"}`}>
                            {isGain ? "+" : ""}${Math.abs(stats.totalGainLoss).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                        <p className={`text-sm mt-1 ${isGain ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                            {isGain ? "+" : ""}{stats.totalGainLossPercent.toFixed(2)}%
                        </p>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl p-6 border border-blue-100 dark:border-blue-700/50">
                        <p className="text-sm text-blue-700 dark:text-blue-300 font-medium mb-1">Assets</p>
                        <p className="text-3xl font-bold text-blue-800 dark:text-blue-200">{investments.length}</p>
                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                            {Object.keys(stats.byType).length} types
                        </p>
                    </div>
                </div>

                {/* Performance Chart */}
                {investments.length > 0 && (
                    <div className="mb-8 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-6">Performance by Asset Type</h2>
                        <div className="h-[300px]">
                            <InvestmentPerformanceChart investments={investments} />
                        </div>
                    </div>
                )}

                {/* Investments Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-[400px] rounded-2xl" />
                        ))}
                    </div>
                ) : investments.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {investments.map((investment) => (
                            <InvestmentCard
                                key={investment.id}
                                investment={investment}
                                onEdit={handleEdit}
                                onDelete={(id) => deleteMutation.mutate(id)}
                                onRefresh={(inv) => refreshPriceMutation.mutate(inv)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <PieChart className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                        <p className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">No investments yet</p>
                        <p className="text-slate-500 dark:text-slate-400 mb-6">Start tracking your investment portfolio</p>
                        <Button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 rounded-xl"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Your First Investment
                        </Button>
                    </div>
                )}
            </div>

            <InvestmentModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                investment={editingInvestment}
                onSubmit={handleCreateOrUpdate}
                isLoading={createMutation.isPending || updateMutation.isPending}
            />
        </div>
    );
}