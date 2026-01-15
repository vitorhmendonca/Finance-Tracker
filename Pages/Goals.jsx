import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Plus, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import GoalCard from "@/components/goals/GoalCard";
import GoalModal from "@/components/goals/GoalModal";
import ContributionModal from "@/components/goals/ContributionModal";

export default function Goals() {
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [selectedGoal, setSelectedGoal] = useState(null);
    const queryClient = useQueryClient();

    const { data: goals = [], isLoading } = useQuery({
        queryKey: ["goals"],
        queryFn: () => base44.entities.SavingsGoal.list("-created_date"),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.SavingsGoal.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["goals"] });
            setIsGoalModalOpen(false);
            setEditingGoal(null);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.SavingsGoal.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["goals"] });
            setIsGoalModalOpen(false);
            setIsContributionModalOpen(false);
            setEditingGoal(null);
            setSelectedGoal(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.SavingsGoal.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["goals"] });
        },
    });

    const handleCreateOrUpdate = (idOrData, data) => {
        if (typeof idOrData === "string") {
            updateMutation.mutate({ id: idOrData, data });
        } else {
            createMutation.mutate(idOrData);
        }
    };

    const handleEdit = (goal) => {
        setEditingGoal(goal);
        setIsGoalModalOpen(true);
    };

    const handleAddContribution = (goal) => {
        setSelectedGoal(goal);
        setIsContributionModalOpen(true);
    };

    const activeGoals = goals.filter(g => g.status === "active");
    const completedGoals = goals.filter(g => g.status === "completed");
    const pausedGoals = goals.filter(g => g.status === "paused");

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-7xl mx-auto p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Savings Goals</h1>
                        <p className="text-slate-500 mt-1">Track progress towards your financial goals</p>
                    </div>
                    <Button
                        onClick={() => {
                            setEditingGoal(null);
                            setIsGoalModalOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 rounded-xl"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        New Goal
                    </Button>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-slate-100 to-slate-200/50 rounded-2xl p-6 border border-slate-200">
                        <p className="text-sm text-slate-700 font-medium mb-1">Active Goals</p>
                        <p className="text-3xl font-bold text-slate-800">{activeGoals.length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-2xl p-6 border border-emerald-100">
                        <p className="text-sm text-emerald-700 font-medium mb-1">Total Saved</p>
                        <p className="text-3xl font-bold text-emerald-800">
                            ${goals.reduce((sum, g) => sum + g.current_amount, 0).toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 text-white">
                        <p className="text-sm text-slate-200 font-medium mb-1">Completed</p>
                        <p className="text-3xl font-bold text-white">{completedGoals.length}</p>
                    </div>
                </div>

                {/* Goals Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-[320px] rounded-2xl" />
                        ))}
                    </div>
                ) : goals.length > 0 ? (
                    <div className="space-y-8">
                        {/* Active Goals */}
                        {activeGoals.length > 0 && (
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 mb-4">Active Goals</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {activeGoals.map((goal) => (
                                        <GoalCard
                                            key={goal.id}
                                            goal={goal}
                                            onEdit={handleEdit}
                                            onDelete={(id) => deleteMutation.mutate(id)}
                                            onAddContribution={handleAddContribution}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Paused Goals */}
                        {pausedGoals.length > 0 && (
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 mb-4">Paused Goals</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {pausedGoals.map((goal) => (
                                        <GoalCard
                                            key={goal.id}
                                            goal={goal}
                                            onEdit={handleEdit}
                                            onDelete={(id) => deleteMutation.mutate(id)}
                                            onAddContribution={handleAddContribution}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Completed Goals */}
                        {completedGoals.length > 0 && (
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 mb-4">Completed Goals</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {completedGoals.map((goal) => (
                                        <GoalCard
                                            key={goal.id}
                                            goal={goal}
                                            onEdit={handleEdit}
                                            onDelete={(id) => deleteMutation.mutate(id)}
                                            onAddContribution={handleAddContribution}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                        <Target className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                        <p className="text-lg font-medium text-slate-900 mb-2">No savings goals yet</p>
                        <p className="text-slate-500 mb-6">Create your first goal to start tracking your progress</p>
                        <Button
                            onClick={() => setIsGoalModalOpen(true)}
                            className="bg-slate-900 hover:bg-slate-800 rounded-xl"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Create Your First Goal
                        </Button>
                    </div>
                )}
            </div>

            {/* Modals */}
            <GoalModal
                open={isGoalModalOpen}
                onOpenChange={setIsGoalModalOpen}
                goal={editingGoal}
                onSubmit={handleCreateOrUpdate}
                isLoading={createMutation.isPending || updateMutation.isPending}
            />

            <ContributionModal
                open={isContributionModalOpen}
                onOpenChange={setIsContributionModalOpen}
                goal={selectedGoal}
                onSubmit={(id, updates) => updateMutation.mutate({ id, data: updates })}
                isLoading={updateMutation.isPending}
            />
        </div>
    );
}