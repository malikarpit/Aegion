"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useDecisions } from "@/lib/hooks/useApi";
import { useMemo } from "react";

// Status → display config
const STATUS_COLORS: Record<string, { color: string; label: string }> = {
    approved:    { color: "hsl(150, 85%, 50%)", label: "Approved" },
    rejected:    { color: "hsl(350, 90%, 60%)", label: "Rejected" },
    pending:     { color: "hsl(42, 100%, 58%)", label: "Pending" },
    superseded:  { color: "hsl(250, 15%, 55%)", label: "Superseded" },
    deliberating:{ color: "hsl(260, 85%, 68%)", label: "Deliberating" },
};

export function DecisionPie() {
    const { data: decisions, loading } = useDecisions();

    // Aggregate decisions by status
    const distribution = useMemo(() => {
        if (!decisions || !Array.isArray(decisions)) return [];
        const counts: Record<string, number> = {};
        for (const d of decisions) {
            const status = d.status ?? "pending";
            counts[status] = (counts[status] ?? 0) + 1;
        }
        return Object.entries(counts).map(([status, value]) => ({
            name: STATUS_COLORS[status]?.label ?? status,
            value,
            color: STATUS_COLORS[status]?.color ?? "hsl(220, 12%, 48%)",
        }));
    }, [decisions]);

    const total = distribution.reduce((s, d) => s + d.value, 0);

    if (loading) {
        return <div className="glass-card-static p-6 h-52 skeleton" />;
    }

    if (distribution.length === 0) {
        return (
            <div className="glass-card-static p-6">
                <h3 className="text-lg font-semibold text-white mb-1">Decisions</h3>
                <p className="text-xs text-slate-500">No decisions recorded yet</p>
            </div>
        );
    }

    return (
        <div className="glass-card-static p-6">
            <h3 className="text-lg font-semibold text-white mb-1">Decisions</h3>
            <p className="text-xs text-slate-500 mb-4">Distribution by status</p>

            <div className="flex items-center gap-6">
                <div className="w-[160px] h-[160px] relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={distribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={72}
                                paddingAngle={3}
                                dataKey="value"
                                strokeWidth={0}
                            >
                                {distribution.map((entry, i) => (
                                    <Cell key={i} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null;
                                    const { name, value } = payload[0].payload;
                                    return (
                                        <div className="bg-[#111118] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
                                            <span className="text-slate-300">{name}: </span>
                                            <span className="text-white font-bold">{value}</span>
                                        </div>
                                    );
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-white">{total}</span>
                        <span className="text-[10px] text-slate-500 uppercase">Total</span>
                    </div>
                </div>

                <div className="flex-1 space-y-3">
                    {distribution.map((d) => (
                        <div key={d.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{ backgroundColor: d.color }}
                                />
                                <span className="text-sm text-slate-300">{d.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-white">
                                    {d.value}
                                </span>
                                <span className="text-xs text-slate-500">
                                    {total > 0 ? ((d.value / total) * 100).toFixed(0) : 0}%
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
