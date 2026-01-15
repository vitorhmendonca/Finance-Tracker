import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdvisorPanel({ recommendations, isLoading, onGetRecommendations }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="bg-gradient-to-br from-slate-100 to-slate-200/50 dark:from-slate-800/50 dark:to-slate-700/50 rounded-2xl border border-slate-200 dark:border-slate-700/50 p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-slate-800 dark:bg-slate-600 text-white">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">AI Financial Advisor</h2>
                        <p className="text-sm text-slate-700 dark:text-slate-300">Personalized recommendations</p>
                    </div>
                </div>

                <Button
                    onClick={onGetRecommendations}
                    disabled={isLoading}
                    className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white"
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
                            className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700/30"
                        >
                            <div className="flex gap-3">
                                <div className={cn(
                                    "p-2 rounded-lg h-fit",
                                    rec.priority === "high" ? "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400" :
                                        rec.priority === "medium" ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" :
                                            "bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-400"
                                )}>
                                    <MessageSquare className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{rec.title}</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{rec.recommendation}</p>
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
                            className="w-full text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800/30"
                        >
                            {expanded ? "Show Less" : `Show ${recommendations.length - 3} More`}
                        </Button>
                    )}
                </div>
            ) : !isLoading && (
                <div className="text-center py-8 text-slate-700 dark:text-slate-300">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Click "Get Advice" to receive personalized financial recommendations</p>
                </div>
            )}
        </div>
    );
}