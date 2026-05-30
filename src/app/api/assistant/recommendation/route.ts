import { NextResponse } from "next/server";
import { runCoralQuery } from "@/lib/coral";

export async function GET() {
  // fetch pending tasks
  const tasks = await runCoralQuery(
    `SELECT * FROM ballowl.tasks WHERE status='pending' ORDER BY created_at NULLS LAST`
  );

  // fetch preferences
  const preferences = await runCoralQuery(`SELECT * FROM ballowl.preferences`);

  // fetch upcoming confirmed calendar events (limit 10)
  const events = await runCoralQuery(
    `SELECT summary, start_date_time FROM google_calendar.events WHERE status='confirmed' ORDER BY start_date_time LIMIT 10`
  );

  // build a small deterministic recommendation object
  const pendingTasks = Array.isArray(tasks) ? tasks.length : 0;
  const nextTask = Array.isArray(tasks) && tasks[0] ? tasks[0].title ?? null : null;

  // prefer a known preference key, fall back to first preference value
  let focusStyle: string | null = null;
  if (Array.isArray(preferences)) {
    const pref = (preferences as any[]).find((p) => p.key === "favourite_focus_style" || p.key === "focus_style");
    if (pref) focusStyle = pref.value ?? null;
    else if (preferences[0]) focusStyle = preferences[0].value ?? null;
  }

  const message = pendingTasks
    ? `You have ${pendingTasks} pending task${pendingTasks === 1 ? "" : "s"}. Start with ${nextTask ?? "your top task"}${focusStyle ? ` using your preferred ${focusStyle} focus style.` : "."}`
    : `You have no pending tasks.`;

  return NextResponse.json({
    pendingTasks,
    nextTask,
    focusStyle,
    message,
    events,
    tasks,
    preferences,
  });
}