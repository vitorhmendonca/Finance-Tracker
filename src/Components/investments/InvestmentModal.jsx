import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

const assetTypes = [
    { value: "stock", label: "Stock" },
    { value: "bond", label: "Bond" },
    { value: "crypto", label: "Cryptocurrency" },
    { value: "etf", label: "ETF" },
    { value: "mutual_fund", label: "Mutual Fund" },
    { value: "real_estate", label: "Real Estate" },
    { value: "cdb", label: "CDB" },
    { value: "other", label: "Other" }
];

export default function InvestmentModal({ open, onOpenChange, onSubmit, isLoading, investment }) {
    const [assetName, setAssetName] = useState("");
    const [assetType, setAssetType] = useState("stock");
    const [quantity, setQuantity] = useState("");
    const [purchasePrice, setPurchasePrice] = useState("");
    const [purchaseDate, setPurchaseDate] = useState("");
    const [notes, setNotes] = useState("");

    useEffect(() => {
        if (investment) {
            setAssetName(investment.asset_name);
            setAssetType(investment.asset_type);
            setQuantity(investment.quantity.toString());
            setPurchasePrice(investment.purchase_price.toString());
            setPurchaseDate(investment.purchase_date);
            setNotes(investment.notes || "");
        } else {
            setAssetName("");
            setAssetType("stock");
            setQuantity("");
            setPurchasePrice("");
            setPurchaseDate(format(new Date(), "yyyy-MM-dd"));
            setNotes("");
        }
    }, [investment, open]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!assetName || !quantity || !purchasePrice || !purchaseDate) return;

        const data = {
            asset_name: assetName,
            asset_type: assetType,
            quantity: parseFloat(quantity),
            purchase_price: parseFloat(purchasePrice),
            purchase_date: purchaseDate,
            current_price: investment?.current_price || parseFloat(purchasePrice),
            notes: notes || undefined
        };

        if (investment) {
            onSubmit(investment.id, data);
        } else {
            onSubmit(data);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md dark:bg-slate-800 dark:border-slate-700">
                <DialogHeader>
                    <DialogTitle className="dark:text-slate-100">{investment ? "Edit Investment" : "Add Investment"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="asset_name" className="text-foreground">Asset Name / Ticker</Label>
                        <Input
                            id="asset_name"
                            placeholder="e.g., AAPL, Bitcoin, VTSAX"
                            value={assetName}
                            onChange={(e) => setAssetName(e.target.value)}
                            required
                            className="bg-background text-foreground border-input"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-foreground">Asset Type</Label>
                        <Select value={assetType} onValueChange={setAssetType} required>
                            <SelectTrigger className="bg-background text-foreground border-input">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                                {assetTypes.map((type) => (
                                    <SelectItem key={type.value} value={type.value} className="text-popover-foreground">
                                        {type.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="quantity" className="text-foreground">Quantity</Label>
                            <Input
                                id="quantity"
                                type="number"
                                step="0.00000001"
                                min="0"
                                placeholder="0"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                required
                                className="bg-background text-foreground border-input"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="purchase_price" className="text-foreground">Purchase Price</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                <Input
                                    id="purchase_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    value={purchasePrice}
                                    onChange={(e) => setPurchasePrice(e.target.value)}
                                    className="pl-7 bg-background text-foreground border-input"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="purchase_date" className="text-foreground">Purchase Date</Label>
                        <Input
                            id="purchase_date"
                            type="date"
                            value={purchaseDate}
                            onChange={(e) => setPurchaseDate(e.target.value)}
                            required
                            className="bg-background text-foreground border-input"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes" className="text-foreground">Notes (optional)</Label>
                        <Textarea
                            id="notes"
                            placeholder="Additional notes about this investment..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={2}
                            className="bg-background text-foreground border-input"
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : investment ? (
                            "Update Investment"
                        ) : (
                            "Add Investment"
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}