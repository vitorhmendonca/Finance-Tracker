import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ShoppingCart, Car, Home, Zap, Film, Heart, GraduationCap, Briefcase, Coffee, Plane, Music, Book, Dumbbell, Utensils, Shirt, Gamepad2, Gift, Package, Phone, Wifi } from "lucide-react";

const availableIcons = [
    { name: "ShoppingCart", icon: ShoppingCart },
    { name: "Car", icon: Car },
    { name: "Home", icon: Home },
    { name: "Zap", icon: Zap },
    { name: "Film", icon: Film },
    { name: "Heart", icon: Heart },
    { name: "GraduationCap", icon: GraduationCap },
    { name: "Briefcase", icon: Briefcase },
    { name: "Coffee", icon: Coffee },
    { name: "Plane", icon: Plane },
    { name: "Music", icon: Music },
    { name: "Book", icon: Book },
    { name: "Dumbbell", icon: Dumbbell },
    { name: "Utensils", icon: Utensils },
    { name: "Shirt", icon: Shirt },
    { name: "Gamepad2", icon: Gamepad2 },
    { name: "Gift", icon: Gift },
    { name: "Package", icon: Package },
    { name: "Phone", icon: Phone },
    { name: "Wifi", icon: Wifi }
];

const colors = [
    { value: "blue", label: "Blue", class: "bg-slate-500" },
    { value: "green", label: "Green", class: "bg-emerald-500" },
    { value: "slate", label: "Gray", class: "bg-slate-500" },
    { value: "orange", label: "Orange", class: "bg-orange-500" },
    { value: "pink", label: "Pink", class: "bg-pink-500" },
    { value: "red", label: "Red", class: "bg-red-500" },
    { value: "yellow", label: "Yellow", class: "bg-yellow-500" },
    { value: "indigo", label: "Indigo", class: "bg-indigo-500" },
    { value: "teal", label: "Teal", class: "bg-teal-500" },
    { value: "cyan", label: "Cyan", class: "bg-cyan-500" }
];

export default function CategoryModal({ open, onOpenChange, onSubmit, isLoading, category }) {
    const [name, setName] = useState("");
    const [type, setType] = useState("expense");
    const [icon, setIcon] = useState("ShoppingCart");
    const [color, setColor] = useState("blue");

    useEffect(() => {
        if (category) {
            setName(category.name);
            setType(category.type);
            setIcon(category.icon || "ShoppingCart");
            setColor(category.color || "blue");
        } else {
            setName("");
            setType("expense");
            setIcon("ShoppingCart");
            setColor("blue");
        }
    }, [category, open]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name) return;

        const data = {
            name,
            type,
            icon,
            color,
            is_default: false
        };

        if (category) {
            onSubmit(category.id, data);
        } else {
            onSubmit(data);
        }
    };

    const selectedIconObj = availableIcons.find(i => i.name === icon) || availableIcons[0];
    const SelectedIcon = selectedIconObj.icon;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{category ? "Edit Category" : "Create Category"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Category Name</Label>
                        <Input
                            id="name"
                            placeholder="e.g., Groceries, Gym Membership"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Type</Label>
                        <Select value={type} onValueChange={setType} required>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="expense">Expense</SelectItem>
                                <SelectItem value="income">Income</SelectItem>
                                <SelectItem value="both">Both</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Icon</Label>
                        <div className="grid grid-cols-5 gap-2">
                            {availableIcons.map((iconObj) => {
                                const IconComponent = iconObj.icon;
                                return (
                                    <button
                                        key={iconObj.name}
                                        type="button"
                                        onClick={() => setIcon(iconObj.name)}
                                        className={`p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${icon === iconObj.name ? "bg-slate-200 dark:bg-slate-600 ring-2 ring-slate-900 dark:ring-slate-300" : ""
                                            }`}
                                    >
                                        <IconComponent className="w-5 h-5" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Color</Label>
                        <div className="flex gap-2 flex-wrap">
                            {colors.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => setColor(c.value)}
                                    className={`w-10 h-10 rounded-full ${c.class} ${color === c.value ? "ring-2 ring-slate-900 dark:ring-slate-100 ring-offset-2" : ""
                                        }`}
                                />
                            ))}
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : category ? (
                            "Update Category"
                        ) : (
                            "Create Category"
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}