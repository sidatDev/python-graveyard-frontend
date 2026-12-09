"use client";

import { useEffect, useState } from "react";
import { getDashboardStats, type DashboardStatsResponse } from "@/services/graves";
import DashboardOverview from "@/components/admin/DashboardOverview";

export default function SuperAdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      });
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
        {error}
      </div>
    );
  }

  if (!stats) {
    return <p className="text-sm text-gray-500">Loading dashboard...</p>;
  }

  return <DashboardOverview stats={stats} />;
}
