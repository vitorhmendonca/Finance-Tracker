import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

const colors = [
    { value: "blue", label: "Blue", class: "bg-slate-500" },
    { value: "green", label: "Green", class: "bg-emerald-500" },
    { value: "slate", label: "Gray", class: "bg-slate-600" },
    { value: "orange", label: "Orange", class: "bg-orange-500" },
    { value: "pink", label: "Pink", class: "bg-pink-500" },
    { value: "red", label: "Red", class: "bg-red-500" }
];

export default function GoalModal({ open, onOpenChange, onSubmit, isLoading, goal }) {
    const [name, setName] = useState("");
    const [targetAmount, setTargetAmount] = useState("");
    const [targetDate, setTargetDate] = useState("");
    const [color, setColor] = useState("blue");

    useEffect(() => {
        if (goal) {
            setName(goal.name);
            setTargetAmount(goal.target_amount.toString());
            setTargetDate(goal.target_date);
            setColor(goal.color || "blue");
        } else {
            setName("");
            setTargetAmount("");
            setTargetDate(format(new Date(), "yyyy-MM-dd"));
            setColor("blue");
        }
    }, [goal, open]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name || !targetAmount || !targetDate) return;

        const data = {
            name,
            target_amount: parseFloat(targetAmount),
            target_date: targetDate,
            color,
            current_amount: goal?.current_amount || 0,
            status: goal?.status || "active"
        };

        if (goal) {
            onSubmit(goal.id, data);
        } else {
            onSubmit(data);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{goal ? "Edit Goal" : "Create New Goal"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Goal Name</Label>
                        <Input
                            id="name"
                            placeholder="e.g., Down Payment, Vacation"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="target_amount">Target Amount</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                            <Input
                                id="target_amount"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={targetAmount}
                                onChange={(e) => setTargetAmount(e.target.value)}
                                className="pl-7"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="target_date">Target Date</Label>
                        <Input
                            id="target_date"
                            type="date"
                            value={targetDate}
                            onChange={(e) => setTargetDate(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Color</Label>
                        <div className="flex gap-2">
                            {colors.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => setColor(c.value)}
                                    className={`w-10 h-10 rounded-full ${c.class} ${color === c.value ? "ring-2 ring-slate-900 ring-offset-2" : ""
                                        }`}
                                />
                            ))}
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-slate-900 hover:bg-slate-800"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : goal ? (
                            "Update Goal"
                        ) : (
                            "Create Goal"
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}