import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StatTile } from "@/components/stats/StatTile";
import { BarBreakdown } from "@/components/stats/BarBreakdown";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import * as statsApi from "@/api/stats";
import { ApiError } from "@/api/client";
import type { Stats } from "@/types";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split("-");
  return `${MONTH_NAMES[Number(month) - 1]} ${year}`;
}

export function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    statsApi
      .getStats()
      .then(setStats)
      .catch((err) => toast.error(err instanceof ApiError ? err.message : "Couldn't load stats"))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (!stats) return null;

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold text-foreground">Stats</h1>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        <StatTile label="Books read" value={stats.totalRead} />
        <StatTile
          label="Average rating"
          value={stats.averageRating !== null ? stats.averageRating.toFixed(1) : "—"}
        />
        <StatTile label="Years active" value={stats.readPerYear.length} />
        <StatTile label="Genres" value={stats.genreBreakdown.length} />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Read per year</CardTitle>
          </CardHeader>
          <CardContent>
            <BarBreakdown
              items={stats.readPerYear.map((r) => ({ label: String(r.year), count: r.count }))}
              emptyText="Finish a book and this fills itself in."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Read per month</CardTitle>
          </CardHeader>
          <CardContent>
            <BarBreakdown
              items={stats.readPerMonth.map((r) => ({ label: formatMonth(r.yearMonth), count: r.count }))}
              emptyText="One month at a time. Nothing yet."
            />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Genre breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <BarBreakdown
              items={stats.genreBreakdown.map((g) => ({ label: g.genre, count: g.count }))}
              emptyText="Add some books and we'll figure out your taste."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
