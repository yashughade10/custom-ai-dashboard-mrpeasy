"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import MetricCard from "@/components/analytics/MetricCard";
import SimpleTable from "@/components/analytics/SimpleTable";
import DealsPipelineChart from "@/components/crm/charts/DealsPipelineChart";
import LifecycleDonutChart from "@/components/crm/charts/LifecycleDonutChart";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Building2, Handshake, DollarSign } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchCrmStats, fetchDealsPipeline, fetchLifecycles, fetchOpportunities } from "@/services/api";

const STAGE_LABELS: Record<string, string> = {
  prospecting: "Prospecting",
  qualification: "Qualification",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed_won: "Closed Won",
  closed_lost: "Closed Lost",
};

const STAGE_BADGE_CLASSES: Record<string, string> = {
  prospecting: "bg-slate-100 text-slate-800 dark:bg-slate-800/50 dark:text-slate-300",
  qualification: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  proposal: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300",
  negotiation: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  closed_won: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  closed_lost: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
};

export default function CrmOverview() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["crm-stats"],
    queryFn: fetchCrmStats,
  });

  const { data: pipelineData, isLoading: pipelineLoading } = useQuery({
    queryKey: ["crm-pipeline"],
    queryFn: fetchDealsPipeline,
  });

  const { data: lifecycleData, isLoading: lifecycleLoading } = useQuery({
    queryKey: ["crm-lifecycle"],
    queryFn: fetchLifecycles,
  });

  const { data: recentOppsData, isLoading: recentOppsLoading } = useQuery({
    queryKey: ["crm-recent-opportunities"],
    queryFn: () => fetchOpportunities({ page: 1 }),
  });

  if (statsLoading || pipelineLoading || lifecycleLoading || recentOppsLoading) {
    return (
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
        <Skeleton className="h-[360px] w-full rounded-xl" />
      </div>
    );
  }

  const recentOpportunities = recentOppsData?.data?.slice(0, 10) || [];
  const totalCustomers = stats?.total_customers ?? stats?.total_companies ?? 0;
  const totalOpportunities = stats?.total_opportunities ?? stats?.total_deals ?? 0;
  const wonOpportunities = stats?.won_opportunities ?? stats?.won_deals ?? 0;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Leads"
          value={Number(stats?.total_leads ?? stats?.total_contacts ?? 0).toLocaleString()}
          icon={Users}
          accentClass="bg-[#DBEAFE] text-[#1D4ED8]"
        />
        <MetricCard
          title="Customer Accounts"
          value={Number(totalCustomers).toLocaleString()}
          icon={Building2}
          accentClass="bg-[#FFEDD5] text-[#C2410C]"
        />
        <MetricCard
          title="Total Opportunities"
          value={Number(totalOpportunities).toLocaleString()}
          icon={Handshake}
          accentClass="bg-[#FEF9C3] text-[#A16207]"
        />
        <MetricCard
          title="Pipeline Value"
          value={`$${Number(stats?.total_pipeline_value || 0).toLocaleString()}`}
          subtitle={`${wonOpportunities} won ${wonOpportunities === 1 ? "opportunity" : "opportunities"}`}
          icon={DollarSign}
          accentClass="bg-[#DCFCE7] text-[#166534]"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Opportunities by Pipeline Stage</CardTitle>
            <CardDescription>Value of opportunities in each stage.</CardDescription>
          </CardHeader>
          <CardContent>
            <DealsPipelineChart data={pipelineData || []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contacts by Lifecycle</CardTitle>
            <CardDescription>Distribution of contacts across lifecycle stages.</CardDescription>
          </CardHeader>
          <CardContent>
            <LifecycleDonutChart data={lifecycleData || []} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Opportunities</CardTitle>
          <CardDescription>Latest 10 opportunities created or updated.</CardDescription>
        </CardHeader>
        <CardContent>
          <SimpleTable
            columns={[
              { key: "name", label: "Opportunity Name" },
              { key: "stage", label: "Stage" },
              { key: "expected_value", label: "Expected Value", align: "right" },
            ]}
            rows={recentOpportunities.map((opp: any) => {
              const stageKey = (opp.stage || "prospecting").toLowerCase();
              const stageLabel =
                STAGE_LABELS[stageKey] ||
                (opp.stage || "Unknown").replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase());
              const badgeClass =
                STAGE_BADGE_CLASSES[stageKey] ||
                "bg-slate-100 text-slate-800 dark:bg-slate-800/50 dark:text-slate-300";

              return {
                name: opp.name,
                stage: (
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${badgeClass}`}>
                    {stageLabel}
                  </span>
                ),
                expected_value: `$${Number(opp.expected_value || 0).toLocaleString()}`,
              };
            })}
          />
        </CardContent>
      </Card>
    </div>
  );
}
