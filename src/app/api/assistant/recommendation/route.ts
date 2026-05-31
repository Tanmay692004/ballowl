import { NextResponse } from "next/server";
import { getCoralContext } from "@/lib/coral-context";

export const runtime = "nodejs";

export async function GET() {
  try {
    const {
      context,
      pendingTasks,
      nextTask,
      focusStyle,
      eventSoon,
      minutesToNextEvent,
      hasGithubToday,
      hasCodingTask,
      githubAvailable,
    } = await getCoralContext();

    let message = "";
    if (pendingTasks === 0) {
      message = "You have no pending tasks.";
    } else if (eventSoon) {
      message = `You have an event in ${minutesToNextEvent ?? "<20"} minutes — do a quick task: ${nextTask ?? "a short task"}.`;
    } else if ((!context.events || context.events.length === 0) && pendingTasks > 0) {
      message = `No upcoming calendar events. Lock in and start: ${nextTask ?? "your top task"}.`;
    } else if (!hasGithubToday && hasCodingTask && githubAvailable) {
      message = `No GitHub activity detected today — good time to work on code: ${nextTask ?? "a coding task"}.`;
    } else {
      message = `You have ${pendingTasks} pending task${pendingTasks === 1 ? "" : "s"}. Start with ${nextTask ?? "your top task"}${focusStyle ? ` using your preferred ${focusStyle} focus style.` : "."}`;
    }

    return NextResponse.json({
      githubUser: context.github.user ? [context.github.user] : [],
      githubRepositories: context.github.repositories,
      pendingTasks,
      nextTask,
      focusStyle,
      message,
      events: context.events,
      tasks: context.tasks,
      preferences: context.preferences,
      githubEvents: context.github.events,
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