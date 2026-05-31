import { runCoralQuery } from "@/lib/coral";

async function safeQuery<T>(query: string, fallback: T): Promise<T> {
  try {
    return (await runCoralQuery(query)) as T;
  } catch (error) {
    console.error("Coral query failed:", query, error);
    return fallback;
  }
}

export async function getCoralContext() {
  // Fetch initial batch in parallel
  const [githubUserResult, tasksResult, preferencesResult, eventsResult] = await Promise.all([
    safeQuery(`SELECT id, login, name FROM github.user LIMIT 1`, []),
    safeQuery(`SELECT title, status FROM ballowl.tasks WHERE status='pending'`, []),
    safeQuery(`SELECT key, value FROM ballowl.preferences`, []),
    safeQuery(`SELECT summary, start_date_time FROM google_calendar.events WHERE status='confirmed' ORDER BY start_date_time LIMIT 10`, [])
  ]);

  const githubUser = Array.isArray(githubUserResult) && githubUserResult.length > 0 ? githubUserResult[0] : null;
  const githubLogin = githubUser?.login ?? null;
  const safeGithubLogin = githubLogin ? githubLogin.replace(/'/g, "''") : null;

  console.log("GITHUB AUTHENTICATED USER:", githubLogin ?? "none");

  // Fetch user repositories and events in parallel based on githubLogin
  let githubRepositories: any[] = [];
  let githubEvents: any[] = [];

  if (githubLogin) {
    const [reposResult, eventsResult] = await Promise.all([
      safeQuery(
        `SELECT full_name, owner__login, pushed_at, updated_at FROM github.user_repos WHERE owner__login = '${safeGithubLogin}' ORDER BY updated_at DESC LIMIT 10`,
        []
      ),
      safeGithubLogin
        ? safeQuery(
            `SELECT id, type, created_at, repo__name, actor__login FROM github.events WHERE username = '${safeGithubLogin}' ORDER BY created_at DESC LIMIT 20`,
            []
          )
        : Promise.resolve([])
    ]);
    githubRepositories = reposResult;
    githubEvents = Array.isArray(eventsResult)
      ? eventsResult.filter((event: any) => event.actor__login === githubLogin)
      : [];
  }

  console.log("GITHUB AUTHENTICATED REPO COUNT:", githubRepositories.length);
  console.log("GITHUB AUTHENTICATED EVENT COUNT:", githubEvents.length);

  const tasks = tasksResult;
  const preferences = preferencesResult;
  const events = eventsResult;

  const pendingTasks = Array.isArray(tasks) ? tasks.length : 0;
  const nextTask = Array.isArray(tasks) && tasks[0] ? tasks[0].title ?? null : null;

  let focusStyle: string | null = null;
  if (Array.isArray(preferences)) {
    const pref = preferences.find((item: any) => item.key === "favourite_focus_style" || item.key === "focus_style");
    if (pref) focusStyle = pref.value ?? null;
    else if (preferences[0]) focusStyle = preferences[0].value ?? null;
  }

  const now = new Date();
  let eventSoon = false;
  let minutesToNextEvent: number | null = null;
  if (Array.isArray(events) && events.length > 0) {
    const nextEvent: any = events[0];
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
  const hasGithubToday = Array.isArray(githubEvents) && githubEvents.some((event: any) => {
    if (!event?.created_at) return false;
    const date = new Date(event.created_at);
    return date.toDateString() === today.toDateString();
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

  const context = {
    tasks: Array.isArray(tasks)
      ? tasks.slice(0, 5).map((task: any) => ({
          title: task.title ?? null,
          status: task.status ?? null,
        }))
      : [],
    preferences: Array.isArray(preferences)
      ? preferences.slice(0, 5).map((preference: any) => ({
          key: preference.key ?? null,
          value: preference.value ?? null,
        }))
      : [],
    events: Array.isArray(events)
      ? events.slice(0, 5).map((event: any) => ({
          summary: event.summary ?? null,
          start_date_time: event.start_date_time ?? null,
        }))
      : [],
    github: {
      user: githubUser,
      repositories: Array.isArray(githubRepositories)
        ? githubRepositories.slice(0, 5).map((repository: any) => ({
            full_name: repository.full_name ?? null,
            owner__login: repository.owner__login ?? null,
            updated_at: repository.updated_at ?? null,
            pushed_at: repository.pushed_at ?? null,
          }))
        : [],
      events: Array.isArray(githubEvents)
        ? githubEvents.slice(0, 5).map((event: any) => ({
            id: event.id ?? null,
            type: event.type ?? null,
            created_at: event.created_at ?? null,
            repo__name: event.repo__name ?? null,
            actor__login: event.actor__login ?? null,
          }))
        : [],
    },
  };

  return {
    context,
    pendingTasks,
    nextTask,
    focusStyle,
    eventSoon,
    minutesToNextEvent,
    hasGithubToday,
    hasCodingTask,
    githubAvailable,
  };
}
