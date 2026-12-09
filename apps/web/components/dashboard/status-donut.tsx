"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_META } from "@/lib/constants";
import type { StatusCount } from "@/types";

export function StatusDonut({
  data,
  loading,
}: {
  data: StatusCount[] | null;
  loading: boolean;
}) {
  const total = (data ?? []).reduce((sum, item) => sum + item.count, 0);
  const chartData = (data ?? [])
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: STATUS_META[item.status].label,
      value: item.count,
      status: item.status,
      color: STATUS_META[item.status].chart,
    }));

  return (
    <section className="surface-card flex flex-col p-5 sm:p-6">
      <div>
        <h2 className="text-sm font-semibold text-ink">Status overview</h2>
        <p className="mt-0.5 text-[12px] text-muted">Where every application stands</p>
      </div>

      <div className="relative mx-auto mt-4 h-[188px] w-full max-w-[220px]">
        {loading && !data ? (
          <div className="flex h-full items-center justify-center">
            <Skeleton className="h-[150px] w-[150px] rounded-full" />
          </div>
        ) : total === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-[13px] font-medium text-ink">No applications yet</p>
            <p className="mt-1 max-w-[180px] text-[11.5px] text-muted">
              Add your first role to see the pipeline breakdown.
            </p>
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={86}
                  paddingAngle={2.5}
                  strokeWidth={0}
                  startAngle={90}
                  endAngle={-270}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [`${value} application${value === 1 ? "" : "s"}`, name]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E9EAF0",
                    boxShadow: "0 18px 40px -16px rgba(23,25,35,0.24)",
                    fontSize: 12,
                    padding: "8px 10px",
                  }}
                  itemStyle={{ color: "#171923" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[26px] font-semibold leading-none tabular text-ink">{total}</span>
              <span className="mt-1 text-[10.5px] font-medium uppercase tracking-wider text-[#9AA0AC]">
                Applications
              </span>
            </div>
          </>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line pt-4">
        {(data ?? []).map((item) => (
          <div key={item.status} className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: STATUS_META[item.status].dot }}
            />
            <span className="truncate text-[11.5px] text-muted">{STATUS_META[item.status].label}</span>
            <span className="ml-auto text-[11.5px] font-semibold tabular text-ink">{item.count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
