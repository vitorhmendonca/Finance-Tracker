import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, TrendingUp } from "lucide-react";

export default function ContributionModal({ open, onOpenChange, goal, onSubmit, isLoading }) {
    const [amount, setAmount] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!amount || parseFloat(amount) <= 0) return;

        const newAmount = goal.current_amount + parseFloat(amount);
        const updates = {
            current_amount: newAmount,
            status: newAmount >= goal.target_amount ? "completed" : goal.status
        };

        onSubmit(goal.id, updates);
        setAmount("");
    };

    if (!goal) return null;

    const remaining = Math.max(goal.target_amount - goal.current_amount, 0);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add Contribution to {goal.name}</DialogTitle>
                </DialogHeader>

                <div className="bg-muted/50 rounded-xl p-4 mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-muted-foreground">Current Amount</span>
                        <span className="font-semibold text-foreground">
                            ${goal.current_amount.toLocaleString()}
                        </span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Remaining</span>
                        <span className="font-semibold text-foreground">
                            ${remaining.toLocaleString()}
                        </span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="amount">Contribution Amount</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg">$</span>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="0.01"
                                max={remaining}
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="pl-8 h-14 text-2xl font-semibold"
                                required
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Maximum: ${remaining.toLocaleString()}
                        </p>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white h-12"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                <TrendingUp className="w-5 h-5 mr-2" />
                                Add Contribution
                            </>
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}