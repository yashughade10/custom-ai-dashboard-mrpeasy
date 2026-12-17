"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import OpportunitiesTable from "@/components/crm/OpportunitiesTable";
import OpportunityPipeline from "@/components/crm/OpportunityPipeline";
import { Button } from "@/components/ui/button";
import { List, Kanban, Plus } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";

const VIEW_STORAGE_KEY = "opportunities_view_mode";

function OpportunitiesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"table" | "kanban">(() => {
    const paramView = searchParams.get("view");
    if (paramView === "board" || paramView === "kanban") return "kanban";
    if (paramView === "list" || paramView === "table") return "table";
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem(VIEW_STORAGE_KEY);
      if (saved === "kanban" || saved === "table") return saved;
    }
    return "table";
  });
  const openCreateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const paramView = searchParams.get("view");
    if (paramView === "board" || paramView === "kanban") {
      setView("kanban");
      sessionStorage.setItem(VIEW_STORAGE_KEY, "kanban");
    } else if (paramView === "list" || paramView === "table") {
      setView("table");
      sessionStorage.setItem(VIEW_STORAGE_KEY, "table");
    }
  }, [searchParams]);

  const handleViewChange = (nextView: "table" | "kanban") => {
    setView(nextView);
    sessionStorage.setItem(VIEW_STORAGE_KEY, nextView);
    const params = new URLSearchParams(searchParams.toString());
    if (nextView === "kanban") {
      params.set("view", "board");
    } else {
      params.delete("view");
    }
    const qs = params.toString();
    router.replace(qs ? `/dashboard/crm/opportunities?${qs}` : "/dashboard/crm/opportunities", { scroll: false });
  };

  return (
    <div className="space-y-6 overflow-x-hidden w-full max-w-full min-w-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Opportunities</h1>
          <p className="text-sm text-muted-foreground">
            Track your sales pipeline, manage deal stages, and monitor expected revenue.
          </p>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-muted p-1 rounded-md flex items-center">
            <Button
              variant={view === "table" ? "secondary" : "ghost"}
              size="sm"
              className="h-8 px-2"
              onClick={() => handleViewChange("table")}
            >
              <List className="h-4 w-4 mr-1" />
              List
            </Button>
            <Button
              variant={view === "kanban" ? "secondary" : "ghost"}
              size="sm"
              className="h-8 px-2"
              onClick={() => handleViewChange("kanban")}
            >
              <Kanban className="h-4 w-4 mr-1" />
              Board
            </Button>
          </div>
          {view === "table" && (
            <Button size="sm" className="gap-1.5" onClick={() => openCreateRef.current?.()}>
              <Plus className="h-4 w-4" />
              Add Opportunity
            </Button>
          )}
        </div>
      </div>

      {view === "table" ? (
        <OpportunitiesTable onOpenCreate={(fn) => { openCreateRef.current = fn; }} />
      ) : (
        <OpportunityPipeline />
      )}
    </div>
  );
}

export default function OpportunitiesPageGuarded() {
  return (
    <RouteGuard module="crm">
      <Suspense fallback={null}>
        <OpportunitiesPage />
      </Suspense>
    </RouteGuard>
  );
}
