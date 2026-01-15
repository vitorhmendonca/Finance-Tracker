import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const categories = ["food", "transport", "rent", "utilities", "entertainment", "health", "education", "other"];

export default function BudgetModal({ open, onOpenChange, onSubmit, isLoading, budget, monthYear }) {
    const [category, setCategory] = useState("");
    const [monthlyLimit, setMonthlyLimit] = useState("");

    useEffect(() => {
        if (budget) {
            setCategory(budget.category);
            setMonthlyLimit(budget.monthly_limit.toString());
        } else {
            setCategory("");
            setMonthlyLimit("");
        }
    }, [budget, open]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!category || !monthlyLimit) return;

        const data = {
            category,
            monthly_limit: parseFloat(monthlyLimit),
            month_year: monthYear
        };

        if (budget) {
            onSubmit(budget.id, data);
        } else {
            onSubmit(data);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{budget ? "Edit Budget" : "Set Budget"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={category} onValueChange={setCategory} required>
                            <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((cat) => (
                                    <SelectItem key={cat} value={cat} className="capitalize">
                                        {cat}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="monthly_limit">Monthly Limit</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">$</span>
                            <Input
                                id="monthly_limit"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={monthlyLimit}
                                onChange={(e) => setMonthlyLimit(e.target.value)}
                                className="pl-8 h-14 text-2xl font-semibold"
                                required
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-slate-900 hover:bg-slate-800"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : budget ? (
                            "Update Budget"
                        ) : (
                            "Set Budget"
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}