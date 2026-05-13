import type { LucideIcon } from "lucide-react";
import {
  CircleDollarSign,
  ClipboardCheck,
  Percent,
  UserRoundPlus,
  Wallet,
} from "lucide-react";

import raw from "@/data/scorecard.json";

const ICONS: Record<string, LucideIcon> = {
  revenue: CircleDollarSign,
  grossProfit: Percent,
  cash: Wallet,
  leads: UserRoundPlus,
  jobsSold: ClipboardCheck,
};

export type MetricRow = {
  title: string;
  icon: LucideIcon;
  actual: string;
  actualRaw: number;
  targetRaw: number;
  target: string;
  recommendation: string;
};

export type WeekBlock = {
  id: string;
  label: string;
  monthKey: string;
  rows: MetricRow[];
};

type MetricRowJson = {
  iconKey: string;
  title: string;
  actual: string;
  actualRaw: number;
  targetRaw: number;
  target: string;
  recommendation: string;
};

type WeekJson = {
  id: string;
  label: string;
  monthKey: string;
  rows: MetricRowJson[];
};

function hydrateWeeks(weeks: WeekJson[]): WeekBlock[] {
  return weeks.map((week) => ({
    id: week.id,
    label: week.label,
    monthKey: week.monthKey,
    rows: week.rows.map((r) => ({
      title: r.title,
      actual: r.actual,
      actualRaw: r.actualRaw,
      targetRaw: r.targetRaw,
      target: r.target,
      recommendation: r.recommendation,
      icon: ICONS[r.iconKey] ?? CircleDollarSign,
    })),
  }));
}

export const WEEKS: WeekBlock[] = hydrateWeeks(
  (raw as { weeks: WeekJson[] }).weeks
);

export function monthLabel(monthKey: string) {
  const [y, m] = monthKey.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export const MONTH_KEYS = [...new Set(WEEKS.map((w) => w.monthKey))].sort(
  (a, b) => b.localeCompare(a)
);
