import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdvisorPanel({ recommendations, isLoading, onGetRecommendations }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-primary text-primary-foreground">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">AI Financial Advisor</h2>
                        <p className="text-sm text-muted-foreground">Personalized recommendations</p>
                    </div>
                </div>

                <Button
                    onClick={onGetRecommendations}
                    disabled={isLoading}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Get Advice
                        </>
                    )}
                </Button>
            </div>

            {recommendations && recommendations.length > 0 ? (
                <div className="space-y-3">
                    {recommendations.slice(0, expanded ? undefined : 3).map((rec, idx) => (
                        <div
                            key={idx}
                            className="bg-muted/30 rounded-xl p-4 border border-border"
                        >
                            <div className="flex gap-3">
                                <div className={cn(
                                    "p-2 rounded-lg h-fit",
                                    rec.priority === "high" ? "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400" :
                                        rec.priority === "medium" ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" :
                                            "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                                )}>
                                    <MessageSquare className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-foreground mb-1">{rec.title}</h4>
                                    <p className="text-sm text-muted-foreground leading-relaxed">{rec.recommendation}</p>
                                    {rec.impact && (
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2">
                                            💡 Impact: {rec.impact}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {recommendations.length > 3 && (
                        <Button
                            variant="ghost"
                            onClick={() => setExpanded(!expanded)}
                            className="w-full text-muted-foreground hover:bg-muted"
                        >
                            {expanded ? "Show Less" : `Show ${recommendations.length - 3} More`}
                        </Button>
                    )}
                </div>
            ) : !isLoading && (
                <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Click "Get Advice" to receive personalized financial recommendations</p>
                </div>
            )}
        </div>
    );
}