import { Link } from "react-router-dom";
import { createPageUrl } from "./utils";
import { LayoutDashboard, ArrowLeftRight, Settings, Plus, Wallet, Target, PiggyBank, TrendingUp, Tag, Moon, Sun, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import AddTransactionModal from "@/components/finance/AddTransactionModal";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/button";

const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, page: "Dashboard" },
    { name: "Transactions", icon: ArrowLeftRight, page: "Transactions" },
    { name: "Recurring", icon: Repeat, page: "Recurring" },
    { name: "Investments", icon: TrendingUp, page: "Investments" },
    { name: "Goals", icon: Target, page: "Goals" },
    { name: "Budgets", icon: PiggyBank, page: "Budgets" },
    { name: "Categories", icon: Tag, page: "Categories" },
    { name: "Settings", icon: Settings, page: "Settings" },
];

export default function Layout({ children, currentPageName }) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const { theme, toggleTheme } = useTheme();
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Transaction.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            setIsAddModalOpen(false);
        },
    });

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-100 fixed h-full">
                {/* Logo */}
                <div className="p-6 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-slate-900">
                            <Wallet className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-slate-900">FinanceFlow</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4">
                    <ul className="space-y-1">
                        {navItems.map((item) => (
                            <li key={item.name}>
                                <Link
                                    to={createPageUrl(item.page)}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200",
                                        currentPageName === item.page
                                            ? "bg-slate-900 text-white"
                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    )}
                                >
                                    <item.icon className="w-5 h-5" />
                                    {item.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Theme Toggle & Quick Add */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-700 space-y-3">
                    <Button
                        variant="outline"
                        onClick={toggleTheme}
                        className="w-full justify-start gap-2"
                    >
                        {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        {theme === "dark" ? "Light Mode" : "Dark Mode"}
                    </Button>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Quick Add
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 lg:ml-64 pb-20 lg:pb-0">
                {children}
            </main>

            {/* Mobile Bottom Navigation */}
            <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 z-50">
                <div className="grid grid-cols-5 px-2 py-2">
                    {navItems.filter(item => !["Settings", "Categories", "Recurring"].includes(item.name)).map((item) => (
                        <Link
                            key={item.name}
                            to={createPageUrl(item.page)}
                            className={cn(
                                "flex flex-col items-center gap-1 py-2 px-2 rounded-xl transition-colors",
                                currentPageName === item.page
                                    ? "text-slate-900 dark:text-slate-100"
                                    : "text-slate-400 dark:text-slate-500"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="text-[10px] font-medium">{item.name}</span>
                        </Link>
                    ))}

                    {/* Settings on mobile */}
                    <Link
                        to={createPageUrl("Settings")}
                        className={cn(
                            "flex flex-col items-center gap-1 py-2 px-2 rounded-xl transition-colors",
                            currentPageName === "Settings"
                                ? "text-slate-900 dark:text-slate-100"
                                : "text-slate-400 dark:text-slate-500"
                        )}
                    >
                        <Settings className="w-5 h-5" />
                        <span className="text-[10px] font-medium">Settings</span>
                    </Link>
                </div>

                {/* Floating Add Button */}
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="absolute left-1/2 -translate-x-1/2 -top-6 flex items-center justify-center w-14 h-14 bg-slate-900 rounded-full shadow-lg shadow-slate-900/30"
                >
                    <Plus className="w-6 h-6 text-white" />
                </button>
            </nav>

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