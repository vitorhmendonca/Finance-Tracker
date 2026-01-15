import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight, Loader2 } from "lucide-react";
import { format } from "date-fns";

const expenseCategories = ["food", "transport", "rent", "utilities", "entertainment", "health", "education", "other"];
const incomeCategories = ["salary", "freelance", "investment", "other"];

export default function AddTransactionModal({ open, onOpenChange, onSubmit, isLoading }) {
    const [type, setType] = useState("expense");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
    const [notes, setNotes] = useState("");

    const categories = type === "income" ? incomeCategories : expenseCategories;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!amount || !category) return;

        onSubmit({
            type,
            amount: parseFloat(amount),
            category,
            date,
            notes: notes || undefined
        });

        // Reset form
        setAmount("");
        setCategory("");
        setNotes("");
        setDate(format(new Date(), "yyyy-MM-dd"));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden bg-background border-border">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle className="text-xl font-semibold text-foreground">Add Transaction</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 p-6 pt-0">
                    {/* Type Toggle */}
                    <div className="flex gap-2 p-1 bg-muted rounded-xl">
                        <button
                            type="button"
                            onClick={() => { setType("expense"); setCategory(""); }}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all",
                                type === "expense"
                                    ? "bg-background shadow-sm text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <ArrowUpRight className="w-4 h-4" />
                            Expense
                        </button>
                        <button
                            type="button"
                            onClick={() => { setType("income"); setCategory(""); }}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all",
                                type === "income"
                                    ? "bg-background shadow-sm text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <ArrowDownLeft className="w-4 h-4" />
                            Income
                        </button>
                    </div>

                    {/* Amount */}
                    <div className="space-y-2">
                        <Label htmlFor="amount" className="text-sm font-medium text-foreground">Amount</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg font-medium">$</span>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="pl-8 h-14 text-2xl font-semibold border-input bg-background text-foreground focus:border-ring focus:ring-ring"
                                required
                            />
                        </div>
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">Category</Label>
                        <Select value={category} onValueChange={setCategory} required>
                            <SelectTrigger className="h-12 border-input bg-background text-foreground">
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                                {categories.map((cat) => (
                                    <SelectItem key={cat} value={cat} className="capitalize text-popover-foreground">
                                        {cat}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Date */}
                    <div className="space-y-2">
                        <Label htmlFor="date" className="text-sm font-medium text-foreground">Date</Label>
                        <Input
                            id="date"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="h-12 border-input bg-background text-foreground"
                            required
                        />
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes" className="text-sm font-medium text-foreground">
                            Notes <span className="text-muted-foreground font-normal">(optional)</span>
                        </Label>
                        <Textarea
                            id="notes"
                            placeholder="Add a note..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="border-input bg-background text-foreground resize-none"
                            rows={2}
                        />
                    </div>

                    {/* Submit */}
                    <Button
                        type="submit"
                        disabled={isLoading || !amount || !category}
                        className={cn(
                            "w-full h-12 text-base font-medium rounded-xl transition-all",
                            type === "income"
                                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                : "bg-primary hover:bg-primary/90 text-primary-foreground"
                        )}
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            `Add ${type === "income" ? "Income" : "Expense"}`
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}