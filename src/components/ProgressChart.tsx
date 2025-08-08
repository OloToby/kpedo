"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";

export type Row = {
  date: string;          // "YYYY-MM-DD"
  count?: number;        // nombre de cigarettes (clé 1 possible)
  cigarettes?: number;   // nombre de cigarettes (clé 2 possible)
  target?: number;       // objectif du jour (facultatif)
};

type Props = { data: Row[] };

/**
 * ProgressChart
 * - Accepte data avec `count` OU `cigarettes`
 * - Affiche la série normalisée `countNorm`
 * - Trace une ligne horizontale d'objectif si `target` est présent
 */
export default function ProgressChart({ data }: Props) {
  // Normalise + trie par date (au cas où)
  const rows = useMemo(() => {
    const norm = data.map((r) => ({
      date: r.date,
      countNorm: typeof r.count === "number" ? r.count : (r.cigarettes ?? 0),
      target: r.target,
    }));
    // tri simple "YYYY-MM-DD"
    norm.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    return norm;
  }, [data]);

  const maxY = useMemo(() => {
    const vals = rows.flatMap((r) =>
      [r.countNorm, r.target].filter((v): v is number => typeof v === "number")
    );
    const max = Math.max(5, ...vals, 0);
    // un peu de marge visuelle
    return Math.ceil(max * 1.1);
  }, [rows]);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis
            allowDecimals={false}
            domain={[0, maxY]}
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={{ stroke: "#e5e7eb" }}
          />
          <Tooltip
            contentStyle={{ borderRadius: 12, borderColor: "#e5e7eb" }}
            labelStyle={{ color: "#111827", fontWeight: 600 }}
            formatter={(value, name) => {
              if (name === "countNorm") return [value as number, "Cigarettes"];
              if (name === "target") return [value as number, "Objectif"];
              return [value as number, name];
            }}
          />
          {/* Ligne principale */}
          <Line
            type="monotone"
            dataKey="countNorm"
            stroke="#f97316"       // orange-500
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
            name="Cigarettes"
          />
          {/* Ligne d'objectif (si target présent sur la 1ère ligne) */}
          {rows.some((r) => typeof r.target === "number") && (
            <ReferenceLine
              y={rows.findLast((r) => typeof r.target === "number")?.target}
              stroke="#22c55e"     // green-500
              strokeDasharray="4 4"
              label={{
                value: "Objectif",
                position: "right",
                fill: "#16a34a",   // green-600
                fontSize: 12,
              }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
