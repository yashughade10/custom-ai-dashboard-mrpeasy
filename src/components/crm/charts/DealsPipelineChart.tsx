"use client";

import ReactECharts from "echarts-for-react";
import { useChartTheme } from "@/components/analytics/charts/useChartTheme";
import { useMemo } from "react";

type DealsPipelineChartProps = {
  data: { dealstage: string; total_value: number; deal_count: number }[];
};

const STAGE_LABELS: Record<string, string> = {
  prospecting: "Prospecting",
  qualification: "Qualification",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed_won: "Closed Won",
  closed_lost: "Closed Lost",
};

function formatStageLabel(stage: string) {
  const key = (stage || "").toLowerCase();
  if (STAGE_LABELS[key]) return STAGE_LABELS[key];
  return (stage || "Unknown").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function DealsPipelineChart({ data }: DealsPipelineChartProps) {
  const theme = useChartTheme();

  const options = useMemo(() => {
    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: any) => {
          const p = params[0];
          const raw = data[p.dataIndex];
          return `<strong>${p.name}</strong><br/>Value: $${Number(raw.total_value || 0).toLocaleString()}<br/>Count: ${Number(raw.deal_count || 0)}`;
        },
      },
      grid: { left: 105, right: 20, top: 20, bottom: 40 },
      xAxis: {
        type: "value",
        axisLabel: {
          color: theme.mutedForeground,
          formatter: (value: number) => `$${Number(value).toLocaleString()}`,
        },
        splitLine: {
          lineStyle: { color: theme.border, type: "dashed" },
        },
      },
      yAxis: {
        type: "category",
        data: data.map((d) => formatStageLabel(d.dealstage)),
        axisLabel: { color: theme.mutedForeground, width: 95, overflow: "truncate" },
      },
      series: [
        {
          type: "bar",
          data: data.map((d) => Number(d.total_value || 0)),
          itemStyle: {
            color: theme.primary,
            borderRadius: [0, 4, 4, 0],
          },
        },
      ],
    };
  }, [data, theme]);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
        No pipeline data available.
      </div>
    );
  }

  return (
    <ReactECharts
      option={options}
      style={{ height: 300 }}
      opts={{ renderer: "svg" }}
    />
  );
}
