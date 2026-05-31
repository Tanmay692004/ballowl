import { NextResponse } from "next/server";
import { runCoralQuery } from "@/lib/coral";

export async function GET() {
  try {
    const safeQuery = async <T>(query: string, fallback: T) => {
      try {
        return (await runCoralQuery(query)) as T;
      } catch (error) {
        console.error("Coral query failed", query, error);
        return fallback;
      }
    };

    // Confirmed by Coral catalog: github.user returns the authenticated account object.
    const githubUser = await safeQuery(
      `SELECT id, login, name FROM github.user LIMIT 1`,
      [] as Array<{ id?: number; login?: string; name?: string }>
    );

    const githubLogin = Array.isArray(githubUser) && githubUser[0]?.login ? githubUser[0].login : null;
    const safeGithubLogin = githubLogin ? githubLogin.replace(/'/g, "''") : null;

    // Confirmed by Coral catalog: ballowl.tasks exposes title and status.
    const tasks = await safeQuery(
      `SELECT title, status FROM ballowl.tasks WHERE status='pending'`,
      [] as Array<{ title?: string; status?: string }>
    );

    // Confirmed by Coral catalog: ballowl.preferences exposes key and value.
    const preferences = await safeQuery(
      `SELECT key, value FROM ballowl.preferences`,
      [] as Array<{ key?: string; value?: string }>
    );

    // Confirmed by Coral catalog: google_calendar.events exposes summary, start_date_time, and status.
    const events = await safeQuery(
      `SELECT summary, start_date_time FROM google_calendar.events WHERE status='confirmed' ORDER BY start_date_time LIMIT 10`,
      [] as Array<{ summary?: string; start_date_time?: string }>
    );

    // Confirmed by Coral catalog: github.user_repos lists repositories for the authenticated user.
    const githubRepositories = githubLogin
      ? await safeQuery(
          `SELECT full_name, owner__login, pushed_at, updated_at FROM github.user_repos ORDER BY updated_at DESC LIMIT 10`,
          [] as Array<{ full_name?: string; owner__login?: string; pushed_at?: string; updated_at?: string }>
        )
      : [];

    // Confirmed by Coral catalog: github.received_events is the authenticated-user activity stream.
    const githubEvents = safeGithubLogin
      ? await safeQuery(
          `SELECT id, type, created_at, repo__name, actor__login FROM github.received_events WHERE username = '${safeGithubLogin}' ORDER BY created_at DESC LIMIT 20`,
          [] as Array<{ id?: string; type?: string; created_at?: string; repo__name?: string; actor__login?: string }>
        )
      : [];

    // Build a small deterministic recommendation object.
    const pendingTasks = Array.isArray(tasks) ? tasks.length : 0;
    const nextTask = Array.isArray(tasks) && tasks[0] ? tasks[0].title ?? null : null;

    let focusStyle: string | null = null;
    if (Array.isArray(preferences)) {
      const pref = (preferences as any[]).find((p) => p.key === "favourite_focus_style" || p.key === "focus_style");
      if (pref) focusStyle = pref.value ?? null;
      else if (preferences[0]) focusStyle = preferences[0].value ?? null;
    }

    const now = new Date();
    let eventSoon = false;
    let minutesToNextEvent: number | null = null;
    if (Array.isArray(events) && events.length > 0) {
      const nextEvent = events[0];
      try {
        if (nextEvent?.start_date_time) {
          const start = new Date(nextEvent.start_date_time);
          const diffMs = start.getTime() - now.getTime();
          minutesToNextEvent = Math.round(diffMs / 60000);
          if (diffMs > 0 && diffMs <= 20 * 60 * 1000) eventSoon = true;
        }
      } catch (error) {
        console.error("Failed to parse calendar time", error);
      }
    }

    const today = new Date();
    const hasGithubToday = Array.isArray(githubEvents) && githubEvents.some((g: any) => {
      if (!g?.created_at) return false;
      const d = new Date(g.created_at);
      return d.toDateString() === today.toDateString();
    });

    const githubAvailable = Boolean(
      (Array.isArray(githubRepositories) && githubRepositories.length > 0) ||
      (Array.isArray(githubEvents) && githubEvents.length > 0)
    );

    const codingKeywords = ["code", "coding", "implement", "dev", "dsa", "leetcode", "algorithms", "programming"];
    const hasCodingTask = Array.isArray(tasks) && tasks.some((task: any) => {
      const title = (task?.title || "").toString().toLowerCase();
      return codingKeywords.some((keyword) => title.includes(keyword));
    });

    let message = "";
    if (pendingTasks === 0) {
      message = "You have no pending tasks.";
    } else if (eventSoon) {
      message = `You have an event in ${minutesToNextEvent ?? "<20"} minutes — do a quick task: ${nextTask ?? "a short task"}.`;
    } else if ((!events || events.length === 0) && pendingTasks > 0) {
      message = `No upcoming calendar events. Lock in and start: ${nextTask ?? "your top task"}.`;
    } else if (!hasGithubToday && hasCodingTask && githubAvailable) {
      message = `No GitHub activity detected today — good time to work on code: ${nextTask ?? "a coding task"}.`;
    } else {
      message = `You have ${pendingTasks} pending task${pendingTasks === 1 ? "" : "s"}. Start with ${nextTask ?? "your top task"}${focusStyle ? ` using your preferred ${focusStyle} focus style.` : "."}`;
    }

    return NextResponse.json({
      githubUser,
      githubRepositories,
      pendingTasks,
      nextTask,
      focusStyle,
      message,
      events,
      tasks,
      preferences,
      githubEvents,
      githubAvailable,
      eventSoon,
      minutesToNextEvent,
      hasGithubToday,
      hasCodingTask,
    });
  } catch (error) {
    console.error("Recommendation route failed", error);

    return NextResponse.json({
      githubUser: [],
      githubRepositories: [],
      pendingTasks: 0,
      nextTask: null,
      focusStyle: null,
      message: "You have no pending tasks.",
      events: [],
      tasks: [],
      preferences: [],
      githubEvents: [],
      githubAvailable: false,
      eventSoon: false,
      minutesToNextEvent: null,
      hasGithubToday: false,
      hasCodingTask: false,
    });
  }
}