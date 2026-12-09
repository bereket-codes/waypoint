"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity } from "lucide-react";
import type { ActivityPoint } from "@/types";

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2.5 shadow-pop">
      <p className="text-[11px] font-medium text-muted">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((item) => (
          <div key={item.name} className="flex items-center gap-2 text-[12px]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-muted">{item.name}</span>
            <span className="ml-auto font-semibold tabular text-ink">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ActivityChart({ data, loading }: { data: ActivityPoint[] | null; loading: boolean }) {
  const hasData = (data ?? []).some((point) => point.applications > 0 || point.interviews > 0);

  return (
    <section className="surface-card flex flex-col p-5 sm:p-6 xl:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Application activity</h2>
          <p className="mt-0.5 text-[12px] text-muted">Applications and interviews over the last 6 months</p>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Applications
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#C7C3F7]" />
            Interviews
          </span>
        </div>
      </div>

      <div className="mt-5 h-[250px] w-full">
        {loading && !data ? (
          <div className="flex h-full items-end gap-3 px-2 pb-6">
            {[45, 70, 40, 85, 60, 95].map((height, index) => (
              <Skeleton key={index} className="flex-1 rounded-md" style={{ height: `${height}%` }} />
            ))}
          </div>
        ) : !hasData ? (
          <EmptyState
            compact
            icon={Activity}
            title="No activity yet"
            description="Applications you add will appear here as a monthly trend."
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data ?? []} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id="applicationsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#635BEB" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#635BEB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#EEF0F4" strokeDasharray="3 4" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#9AA0AC" }}
                dy={8}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#A2A8B4" }}
                width={44}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#DCDEE7", strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="applications"
                name="Applications"
                stroke="#635BEB"
                strokeWidth={2.2}
                fill="url(#applicationsFill)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
              />
              <Line
                type="monotone"
                dataKey="interviews"
                name="Interviews"
                stroke="#C7C3F7"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3.5, strokeWidth: 2, stroke: "#fff" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
