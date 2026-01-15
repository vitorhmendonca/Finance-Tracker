import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Plus, Repeat, Pencil, Trash2, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import RecurringTransactionModal from "@/components/recurring/RecurringTransactionModal";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Recurring() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRecurring, setEditingRecurring] = useState(null);
    const queryClient = useQueryClient();

    const { data: recurring = [], isLoading } = useQuery({
        queryKey: ["recurring"],
        queryFn: () => base44.entities.RecurringTransaction.list("-created_date"),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.RecurringTransaction.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["recurring"] });
            setIsModalOpen(false);
            setEditingRecurring(null);
            toast.success("Recurring transaction created");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.RecurringTransaction.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["recurring"] });
            setIsModalOpen(false);
            setEditingRecurring(null);
            toast.success("Recurring transaction updated");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.RecurringTransaction.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["recurring"] });
            toast.success("Recurring transaction deleted");
        },
    });

    const toggleActiveMutation = useMutation({
        mutationFn: ({ id, isActive }) =>
            base44.entities.RecurringTransaction.update(id, { is_active: isActive }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["recurring"] });
        },
    });

    const handleCreateOrUpdate = (idOrData, data) => {
        if (typeof idOrData === "string") {
            updateMutation.mutate({ id: idOrData, data });
        } else {
            createMutation.mutate(idOrData);
        }
    };

    const activeRecurring = recurring.filter(r => r.is_active);
    const pausedRecurring = recurring.filter(r => !r.is_active);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            <div className="max-w-5xl mx-auto p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-slate-100">Recurring & Bills</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Automate transactions and track upcoming bills</p>
                    </div>
                    <Button
                        onClick={() => {
                            setEditingRecurring(null);
                            setIsModalOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 rounded-xl"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add New
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-2xl p-6 border border-emerald-100 dark:border-emerald-700/50">
                        <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium mb-1">Active</p>
                        <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-200">{activeRecurring.length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-800/50 dark:to-slate-700/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mb-1">Paused</p>
                        <p className="text-3xl font-bold text-slate-800 dark:text-slate-200">{pausedRecurring.length}</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-24 rounded-xl" />
                        ))}
                    </div>
                ) : recurring.length > 0 ? (
                    <div className="space-y-6">
                        {activeRecurring.length > 0 && (
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">Active</h2>
                                <div className="space-y-3">
                                    {activeRecurring.map((item) => (
                                        <div
                                            key={item.id}
                                            className="group bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className={cn(
                                                        "p-3 rounded-xl",
                                                        item.type === "income"
                                                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                                                            : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                                                    )}>
                                                        <Repeat className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <p className="font-medium text-slate-900 dark:text-slate-100 capitalize">{item.category}</p>
                                                            <Badge variant="secondary" className="text-xs capitalize">{item.frequency}</Badge>
                                                            {item.is_bill && (
                                                                <Badge className={cn(
                                                                    "text-xs",
                                                                    item.is_paid
                                                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                                                                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                                                                )}>
                                                                    {item.is_paid ? "Paid" : "Due"}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                                            {item.is_bill ? "Due" : "Next"}: {format(new Date(item.next_occurrence), "MMM d, yyyy")}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <p className={cn(
                                                        "text-lg font-semibold",
                                                        item.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-slate-100"
                                                    )}>
                                                        {item.type === "income" ? "+" : "-"}${item.amount.toLocaleString()}
                                                    </p>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => toggleActiveMutation.mutate({ id: item.id, isActive: false })}
                                                        >
                                                            <Pause className="w-4 h-4 text-slate-400 hover:text-amber-500" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => {
                                                                setEditingRecurring(item);
                                                                setIsModalOpen(true);
                                                            }}
                                                        >
                                                            <Pencil className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => deleteMutation.mutate(item.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {pausedRecurring.length > 0 && (
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">Paused</h2>
                                <div className="space-y-3">
                                    {pausedRecurring.map((item) => (
                                        <div
                                            key={item.id}
                                            className="group bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700 opacity-60 hover:opacity-100 transition-all"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 rounded-xl bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                                                        <Repeat className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <p className="font-medium text-slate-700 dark:text-slate-300 capitalize">{item.category}</p>
                                                            <Badge variant="secondary" className="text-xs capitalize">{item.frequency}</Badge>
                                                        </div>
                                                        <p className="text-sm text-slate-400 dark:text-slate-500">Paused</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <p className="text-lg font-semibold text-slate-500 dark:text-slate-400">
                                                        {item.type === "income" ? "+" : "-"}${item.amount.toLocaleString()}
                                                    </p>
                                                    <div className="flex gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => toggleActiveMutation.mutate({ id: item.id, isActive: true })}
                                                        >
                                                            <Play className="w-4 h-4 text-emerald-500" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => deleteMutation.mutate(item.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <Repeat className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                        <p className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">No recurring transactions</p>
                        <p className="text-slate-500 dark:text-slate-400 mb-6">Automate your regular income and expenses</p>
                        <Button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 rounded-xl"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Create Your First Recurring
                        </Button>
                    </div>
                )}
            </div>

            <RecurringTransactionModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                recurring={editingRecurring}
                onSubmit={handleCreateOrUpdate}
                isLoading={createMutation.isPending || updateMutation.isPending}
            />
        </div>
    );
}