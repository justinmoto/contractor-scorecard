"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { MONTH_KEYS, WEEKS, monthLabel, type WeekBlock } from "@/lib/scorecard";

function isOnTrack(actual: number, target: number) {
  return actual >= target;
}

function metricShort(title: string) {
  const map: Record<string, string> = {
    "Weekly revenue": "revenue",
    "Gross profit": "gross profit",
    "Cash balance": "cash",
    Leads: "leads",
    "Jobs sold": "jobs sold",
  };
  return map[title] ?? title.toLowerCase();
}

function joinList(items: string[]) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

/** Exactly two sentences summarizing the cards for this week. */
function scorecardSummaryLines(week: WeekBlock): [string, string] {
  const rows = week.rows.map((r) => ({
    short: metricShort(r.title),
    on: isOnTrack(r.actualRaw, r.targetRaw),
  }));
  const n = rows.length;
  const on = rows.filter((r) => r.on).length;
  const off = rows.filter((r) => !r.on).map((r) => r.short);

  let first: string;
  if (on === n) {
    first = `For ${week.label}, every metric met or passed the target you set.`;
  } else if (on === 0) {
    first = `For ${week.label}, every metric is still short of the target you set.`;
  } else {
    first = `For ${week.label}, ${on} of ${n} metrics are on track and ${n - on} still need attention before you call the week done.`;
  }

  let second: string;
  if (off.length === 0) {
    second =
      "Keep the same discipline on estimates, billing, and crew cost so the next stretch does not hand any of that progress back.";
  } else if (off.length === 1) {
    second = `Put ${off[0]!} at the front of the conversation with whoever owns that number so the rest of the board does not drift while you wait.`;
  } else {
    second = `Start with ${joinList(off)} where the gap is widest, then work the smaller misses so the next bid cycle is not fighting last week's slack.`;
  }

  return [first, second];
}

function TargetProgress({ actual, target }: { actual: number; target: number }) {
  const pct = Math.min(Math.round((actual / target) * 100), 100);
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
        <span>Progress to target</span>
        <span className="tabular-nums font-medium text-foreground">{pct}%</span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function Home() {
  const first = WEEKS[0]!;
  const [monthKey, setMonthKey] = useState(first.monthKey);
  const [weekId, setWeekId] = useState(first.id);

  const weeksInMonth = useMemo(
    () =>
      WEEKS.filter((w) => w.monthKey === monthKey).sort((a, b) =>
        b.id.localeCompare(a.id)
      ),
    [monthKey]
  );

  const week =
    weeksInMonth.find((w) => w.id === weekId) ?? weeksInMonth[0] ?? first;

  const summary = useMemo(() => scorecardSummaryLines(week), [week]);

  useEffect(() => {
    if (!weeksInMonth.some((w) => w.id === weekId)) {
      const next = weeksInMonth[0]?.id;
      if (next) setWeekId(next);
    }
  }, [weeksInMonth, weekId]);

  return (
    <div className="min-h-screen bg-muted/30 py-4 px-2 sm:px-3 md:py-5 md:px-4">
      <div className="mx-auto w-full max-w-[min(100%,90rem)] space-y-4 md:space-y-5">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Contractor scorecard
          </p>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Weekly numbers
          </h1>
          <div className="max-w-2xl space-y-2 text-base leading-relaxed text-muted-foreground sm:text-[14px]">
            <p>{summary[0]} {summary[1]}</p>
          </div>
        </header>

        <div
          className="flex flex-wrap items-center gap-2 sm:justify-end"
          role="toolbar"
          aria-label="Reporting period"
        >
          <Select
            value={monthKey}
            onValueChange={(m) => {
              setMonthKey(m);
              const list = WEEKS.filter((w) => w.monthKey === m).sort((a, b) =>
                b.id.localeCompare(a.id)
              );
              const next = list.find((w) => w.id === weekId) ?? list[0];
              if (next) setWeekId(next.id);
            }}
          >
            <SelectTrigger
              size="sm"
              aria-label="Reporting month"
              className={cn(
                "h-9 w-fit max-w-full shrink-0 rounded-full border-border bg-background px-3 shadow-xs",
                "gap-2 [&_svg]:text-muted-foreground"
              )}
            >
              <CalendarDays className="size-3.5 shrink-0" aria-hidden />
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent align="end" position="popper" sideOffset={6}>
              {MONTH_KEYS.map((mk) => (
                <SelectItem key={mk} value={mk}>
                  Month of {monthLabel(mk)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={weekId} onValueChange={setWeekId}>
            <SelectTrigger
              size="sm"
              aria-label="Reporting week"
              className={cn(
                "h-9 w-fit max-w-full shrink-0 rounded-full border-border bg-background px-3 shadow-xs",
                "gap-2 [&_svg]:text-muted-foreground"
              )}
            >
              <CalendarDays className="size-3.5 shrink-0" aria-hidden />
              <SelectValue placeholder="Week" />
            </SelectTrigger>
            <SelectContent align="end" position="popper" sideOffset={6}>
              {weeksInMonth.map((w) => (
                <SelectItem key={w.id} value={w.id}>
                  {w.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <section
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Scorecard metrics"
        >
          {week.rows.map((m) => {
            const Icon = m.icon;
            const onTrack = isOnTrack(m.actualRaw, m.targetRaw);
            return (
              <Card
                key={m.title}
                className={cn(
                  "h-full gap-0 py-0 shadow-xs ring-1 ring-border/80",
                  "flex flex-col overflow-hidden"
                )}
              >
                <CardHeader className="border-b border-border/60 px-5 pb-4 pt-5 sm:px-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                        aria-hidden
                      >
                        <Icon className="size-5 stroke-[1.6]" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <CardTitle className="text-[15px] font-semibold leading-snug">
                          {m.title}
                        </CardTitle>
                        <CardDescription className="text-xs leading-normal">
                          Target{" "}
                          <span className="font-medium text-foreground">
                            {m.target}
                          </span>
                        </CardDescription>
                      </div>
                    </div>
                    <Badge
                      variant={onTrack ? "outline" : "destructive"}
                      className={cn(
                        "max-w-38 shrink-0 whitespace-normal text-center text-[10px] font-semibold uppercase leading-tight tracking-wide",
                        onTrack &&
                          "border-emerald-600/30 bg-emerald-600/10 text-emerald-800 hover:bg-emerald-600/15 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-100 dark:hover:bg-emerald-500/20"
                      )}
                    >
                      {onTrack ? "On Track" : "Needs Attention"}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-5 px-5 pb-5 pt-5 sm:px-6">
                  <div className="space-y-1">
                    <p className="text-3xl font-semibold tabular-nums tracking-tight text-foreground sm:text-[2rem] sm:leading-none">
                      {m.actual}
                    </p>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      This week
                    </p>
                  </div>

                  <TargetProgress actual={m.actualRaw} target={m.targetRaw} />

                  <p className="border-t border-border/60 pt-4 text-sm leading-relaxed text-muted-foreground">
                    {m.recommendation}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </div>
    </div>
  );
}
