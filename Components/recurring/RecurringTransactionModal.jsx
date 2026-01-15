import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight, Loader2 } from "lucide-react";
import { format, addDays, addWeeks, addMonths, addYears } from "date-fns";
import { Switch } from "@/components/ui/switch";

export default function RecurringTransactionModal({ open, onOpenChange, onSubmit, isLoading, recurring }) {
    const [type, setType] = useState("expense");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [frequency, setFrequency] = useState("monthly");
    const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
    const [endDate, setEndDate] = useState("");
    const [notes, setNotes] = useState("");
    const [isBill, setIsBill] = useState(false);
    const [isPaid, setIsPaid] = useState(false);
    const [autoPay, setAutoPay] = useState(false);
    const [reminderDays, setReminderDays] = useState(3);

    useEffect(() => {
        if (recurring) {
            setType(recurring.type);
            setAmount(recurring.amount.toString());
            setCategory(recurring.category);
            setFrequency(recurring.frequency);
            setStartDate(recurring.start_date);
            setEndDate(recurring.end_date || "");
            setNotes(recurring.notes || "");
            setIsBill(recurring.is_bill || false);
            setIsPaid(recurring.is_paid || false);
            setAutoPay(recurring.auto_pay || false);
            setReminderDays(recurring.reminder_days || 3);
        } else {
            setAmount("");
            setCategory("");
            setFrequency("monthly");
            setStartDate(format(new Date(), "yyyy-MM-dd"));
            setEndDate("");
            setNotes("");
            setIsBill(false);
            setIsPaid(false);
            setAutoPay(false);
            setReminderDays(3);
        }
    }, [recurring, open]);

    const calculateNextOccurrence = (start, freq) => {
        const date = new Date(start);
        switch (freq) {
            case "daily": return format(addDays(date, 1), "yyyy-MM-dd");
            case "weekly": return format(addWeeks(date, 1), "yyyy-MM-dd");
            case "biweekly": return format(addWeeks(date, 2), "yyyy-MM-dd");
            case "monthly": return format(addMonths(date, 1), "yyyy-MM-dd");
            case "quarterly": return format(addMonths(date, 3), "yyyy-MM-dd");
            case "yearly": return format(addYears(date, 1), "yyyy-MM-dd");
            default: return start;
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!amount || !category) return;

        const data = {
            type,
            amount: parseFloat(amount),
            category,
            frequency,
            start_date: startDate,
            end_date: endDate || undefined,
            next_occurrence: calculateNextOccurrence(startDate, frequency),
            notes: notes || undefined,
            is_active: true,
            is_bill: isBill,
            is_paid: isBill ? isPaid : false,
            auto_pay: isBill ? autoPay : false,
            reminder_days: isBill ? reminderDays : 3
        };

        if (recurring) {
            onSubmit(recurring.id, data);
        } else {
            onSubmit(data);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto dark:bg-slate-800 dark:border-slate-700">
                <DialogHeader>
                    <DialogTitle className="dark:text-slate-100">{recurring ? "Edit" : "Create"} Recurring Transaction</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-700 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setType("expense")}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-medium transition-all",
                                type === "expense"
                                    ? "bg-white dark:bg-slate-800 shadow-sm text-slate-900 dark:text-slate-100"
                                    : "text-slate-500 dark:text-slate-400"
                            )}
                        >
                            <ArrowUpRight className="w-4 h-4" />
                            Expense
                        </button>
                        <button
                            type="button"
                            onClick={() => setType("income")}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-medium transition-all",
                                type === "income"
                                    ? "bg-white dark:bg-slate-800 shadow-sm text-slate-900 dark:text-slate-100"
                                    : "text-slate-500 dark:text-slate-400"
                            )}
                        >
                            <ArrowDownLeft className="w-4 h-4" />
                            Income
                        </button>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                        <Label htmlFor="isBill" className="dark:text-slate-200">This is a bill (requires payment tracking)</Label>
                        <Switch
                            id="isBill"
                            checked={isBill}
                            onCheckedChange={setIsBill}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="amount" className="dark:text-slate-200">Amount</Label>
                        <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            className="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="dark:text-slate-200">Category</Label>
                        <Input
                            placeholder="e.g., Rent, Salary, Subscription"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            required
                            className="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="dark:text-slate-200">Frequency</Label>
                        <Select value={frequency} onValueChange={setFrequency} required>
                            <SelectTrigger className="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                                <SelectItem value="daily">Daily</SelectItem>
                                <SelectItem value="weekly">Weekly</SelectItem>
                                <SelectItem value="biweekly">Bi-weekly</SelectItem>
                                <SelectItem value="monthly">Monthly</SelectItem>
                                <SelectItem value="quarterly">Quarterly</SelectItem>
                                <SelectItem value="yearly">Yearly</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startDate" className="dark:text-slate-200">Start Date</Label>
                            <Input
                                id="startDate"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                                className="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="endDate" className="dark:text-slate-200">End Date (Optional)</Label>
                            <Input
                                id="endDate"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                min={startDate}
                                className="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100"
                            />
                        </div>
                    </div>

                    {isBill && (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="reminderDays" className="dark:text-slate-200">Reminder (days before)</Label>
                                <Input
                                    id="reminderDays"
                                    type="number"
                                    value={reminderDays}
                                    onChange={(e) => setReminderDays(parseInt(e.target.value))}
                                    min="0"
                                    className="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100"
                                />
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                                <Label htmlFor="autoPay" className="dark:text-slate-200">Auto-pay enabled</Label>
                                <Switch
                                    id="autoPay"
                                    checked={autoPay}
                                    onCheckedChange={setAutoPay}
                                />
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                                <Label htmlFor="isPaid" className="dark:text-slate-200">Mark as paid</Label>
                                <Switch
                                    id="isPaid"
                                    checked={isPaid}
                                    onCheckedChange={setIsPaid}
                                />
                            </div>
                        </>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="notes" className="dark:text-slate-200">Notes (Optional)</Label>
                        <Textarea
                            id="notes"
                            placeholder="Add a note..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={2}
                            className="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100"
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading || !amount || !category}
                        className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : recurring ? (
                            "Update Recurring"
                        ) : (
                            "Create Recurring"
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}