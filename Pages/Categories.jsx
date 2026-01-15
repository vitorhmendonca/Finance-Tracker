import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Plus, Tag, Pencil, Trash2, ShoppingCart, Car, Home, Zap, Film, Heart, GraduationCap, Briefcase, Coffee, Plane, Music, Book, Dumbbell, Utensils, Shirt, Gamepad2, Gift, Package, Phone, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import CategoryModal from "@/components/categories/CategoryModal";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const iconMap = {
    ShoppingCart, Car, Home, Zap, Film, Heart, GraduationCap, Briefcase,
    Coffee, Plane, Music, Book, Dumbbell, Utensils, Shirt, Gamepad2, Gift,
    Package, Phone, Wifi
};

const colorClasses = {
    blue: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700",
    green: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700",
    slate: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700",
    orange: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700",
    pink: "bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-900/30 dark:text-pink-300 dark:border-pink-700",
    red: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
    yellow: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700",
    indigo: "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-700",
    teal: "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700",
    cyan: "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-300 dark:border-cyan-700"
};

export default function Categories() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const queryClient = useQueryClient();

    const { data: categories = [], isLoading } = useQuery({
        queryKey: ["categories"],
        queryFn: () => base44.entities.Category.list("-created_date"),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Category.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            setIsModalOpen(false);
            setEditingCategory(null);
            toast.success("Category created");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Category.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            setIsModalOpen(false);
            setEditingCategory(null);
            toast.success("Category updated");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Category.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            toast.success("Category deleted");
        },
    });

    const handleCreateOrUpdate = (idOrData, data) => {
        if (typeof idOrData === "string") {
            updateMutation.mutate({ id: idOrData, data });
        } else {
            createMutation.mutate(idOrData);
        }
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setIsModalOpen(true);
    };

    const expenseCategories = categories.filter(c => c.type === "expense" || c.type === "both");
    const incomeCategories = categories.filter(c => c.type === "income" || c.type === "both");

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            <div className="max-w-5xl mx-auto p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-slate-100">Categories</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your transaction categories</p>
                    </div>
                    <Button
                        onClick={() => {
                            setEditingCategory(null);
                            setIsModalOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 rounded-xl"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        New Category
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/20 rounded-2xl p-6 border border-rose-100 dark:border-rose-700/50">
                        <p className="text-sm text-rose-700 dark:text-rose-300 font-medium mb-1">Expense Categories</p>
                        <p className="text-3xl font-bold text-rose-800 dark:text-rose-200">{expenseCategories.length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-2xl p-6 border border-emerald-100 dark:border-emerald-700/50">
                        <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium mb-1">Income Categories</p>
                        <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-200">{incomeCategories.length}</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-20 rounded-xl" />
                        ))}
                    </div>
                ) : categories.length > 0 ? (
                    <div className="space-y-6">
                        {expenseCategories.length > 0 && (
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">Expense Categories</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {expenseCategories.map((category) => {
                                        const IconComponent = iconMap[category.icon] || Tag;
                                        return (
                                            <div
                                                key={category.id}
                                                className="group bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className={cn(
                                                            "p-2 rounded-lg border",
                                                            colorClasses[category.color] || colorClasses.blue
                                                        )}>
                                                            <IconComponent className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-slate-900 dark:text-slate-100">{category.name}</p>
                                                            {category.is_default && (
                                                                <Badge variant="secondary" className="mt-1 text-xs">Default</Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => handleEdit(category)}
                                                        >
                                                            <Pencil className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300" />
                                                        </Button>
                                                        {!category.is_default && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8"
                                                                onClick={() => deleteMutation.mutate(category.id)}
                                                            >
                                                                <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {incomeCategories.length > 0 && (
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">Income Categories</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {incomeCategories.map((category) => {
                                        const IconComponent = iconMap[category.icon] || Tag;
                                        return (
                                            <div
                                                key={category.id}
                                                className="group bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className={cn(
                                                            "p-2 rounded-lg border",
                                                            colorClasses[category.color] || colorClasses.blue
                                                        )}>
                                                            <IconComponent className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-slate-900 dark:text-slate-100">{category.name}</p>
                                                            {category.is_default && (
                                                                <Badge variant="secondary" className="mt-1 text-xs">Default</Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => handleEdit(category)}
                                                        >
                                                            <Pencil className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300" />
                                                        </Button>
                                                        {!category.is_default && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8"
                                                                onClick={() => deleteMutation.mutate(category.id)}
                                                            >
                                                                <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <Tag className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                        <p className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">No custom categories yet</p>
                        <p className="text-slate-500 dark:text-slate-400 mb-6">Create categories to organize your transactions</p>
                        <Button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 rounded-xl"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Create Your First Category
                        </Button>
                    </div>
                )}
            </div>

            <CategoryModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                category={editingCategory}
                onSubmit={handleCreateOrUpdate}
                isLoading={createMutation.isPending || updateMutation.isPending}
            />
        </div>
    );
}