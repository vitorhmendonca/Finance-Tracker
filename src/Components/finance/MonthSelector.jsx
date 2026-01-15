import { format, addMonths, subMonths } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function MonthSelector({ currentDate, onChange }) {
    return (
        <div className="flex items-center gap-2">
            <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg"
                onClick={() => onChange(subMonths(currentDate, 1))}
            >
                <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="min-w-[140px] text-center">
                <span className="font-semibold text-foreground">
                    {format(currentDate, "MMMM yyyy")}
                </span>
            </div>

            <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg"
                onClick={() => onChange(addMonths(currentDate, 1))}
            >
                <ChevronRight className="w-4 h-4" />
            </Button>
        </div>
    );
}