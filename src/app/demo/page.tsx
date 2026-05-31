"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AbstractOwl } from "@/components/owl/abstract-owl";

type RecommendationResponse = {
  githubUser: Array<{ name?: string; login?: string }>;
  githubRepositories?: Array<{
    full_name?: string;
    owner__login?: string;
    pushed_at?: string;
    updated_at?: string;
    html_url?: string;
  }>;
  pendingTasks: number;
  nextTask: string | null;
  focusStyle: string | null;
  message: string;
  events: Array<{ summary?: string; start_date_time?: string }>;
  tasks: Array<{ title?: string; status?: string }>;
  preferences: Array<{ key?: string; value?: string }>;
  githubEvents: Array<{
    id?: string;
    type?: string;
    created_at?: string;
    repo__name?: string;
    actor__login?: string;
  }>;
  eventSoon?: boolean;
  minutesToNextEvent?: number | null;
  hasGithubToday?: boolean;
  hasCodingTask?: boolean;
  githubAvailable?: boolean;
};

type AIRecommendationResponse = {
  recommendation: string;
  reasoning: string;
  nextAction: string;
};

function formatDateTime(value?: string) {
  if (!value) return "Unknown time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatGithubTime(value?: string) {
  if (!value) return "Unknown time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatGithubEventText(event: { type?: string }) {
  switch (event.type) {
    case "PushEvent":
      return "Pushed to";
    case "PullRequestEvent":
      return "Opened PR in";
    case "WatchEvent":
      return "Starred";
    case "CreateEvent":
      return "Created repository";
    default:
      const action = event.type ? event.type.replace(/Event$/, "") : "Activity";
      return `${action} in`;
  }
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
      <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</div>
      <div className="mt-1 text-lg font-medium text-slate-50">{value}</div>
    </div>
  );
}

function InfoCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.045] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm uppercase tracking-[0.22em] text-slate-400">{title}</div>
          {subtitle ? <p className="mt-2 text-sm text-slate-400">{subtitle}</p> : null}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default function DemoPage() {
  const [data, setData] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiData, setAiData] = useState<AIRecommendationResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadRecommendation() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("/api/assistant/recommendation", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Failed to load recommendation (${response.status})`);
        }

        const result = (await response.json()) as RecommendationResponse;
        if (active) setData(result);
      } catch (fetchError) {
        if (active) {
          setError(fetchError instanceof Error ? fetchError.message : "Unable to load demo data");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRecommendation();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAiRecommendation() {
      try {
        setAiLoading(true);
        setAiError(null);

        const response = await fetch("/api/assistant/ai-recommendation", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Failed to load AI recommendation (${response.status})`);
        }

        const result = (await response.json()) as AIRecommendationResponse;
        if (active) setAiData(result);
      } catch (fetchError) {
        if (active) {
          setAiError(fetchError instanceof Error ? fetchError.message : "Unable to load AI recommendation");
        }
      } finally {
        if (active) setAiLoading(false);
      }
    }

    loadAiRecommendation();

    return () => {
      active = false;
    };
  }, []);

  const pendingTasks = data?.pendingTasks ?? 0;
  const upcomingEvents = data?.events?.length ?? 0;
  const githubActivityToday = data?.githubAvailable
    ? data?.hasGithubToday
      ? "Active today"
      : "Inactive today"
    : "Unavailable";
  const focusStyle = data?.focusStyle ?? "Not set";
  const nextTask = data?.nextTask ?? "Nothing queued";
  const recommendation = data?.message ?? "Loading recommendation...";
  const displayName = data?.githubUser?.[0]?.name ?? data?.githubUser?.[0]?.login ?? "there";
  const githubSectionVisible = Boolean(
    data?.githubAvailable && ((data?.githubEvents?.length ?? 0) > 0 || (data?.githubRepositories?.length ?? 0) > 0)
  );
  const githubContextLine = data?.githubAvailable
    ? `GitHub is ${githubActivityToday.toLowerCase()}`
    : "GitHub context is unavailable";
  const aiRecommendation = aiData?.recommendation ?? "Start your next pending task.";
  const aiReasoning = aiData?.reasoning ?? "AI temporarily unavailable.";
  const aiNextAction = aiData?.nextAction ?? "Open the first pending task.";

  return (
    <main className="min-h-screen overflow-hidden bg-[#07111f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.14),transparent_32%),radial-gradient(circle_at_80%_10%,rgba(96,165,250,0.12),transparent_24%),linear-gradient(to_bottom,rgba(7,17,31,0.98),rgba(4,9,18,1))]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(circle_at_center,rgba(148,163,184,0.16),transparent_55%)] blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 md:px-10 lg:px-12">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Ball Owl</p>
              <h1 className="mt-2 text-2xl font-medium text-slate-50 md:text-3xl">
                Multiple Sources. One Interface.
              </h1>
            </div>

            <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">
              Powered by Coral
            </div>
          </div>

          <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="rounded-[36px] border border-white/10 bg-white/[0.04] p-6 shadow-[0_40px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:p-8"
            >
              <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
                <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                  <div className="w-full max-w-[340px]">
                    <AbstractOwl />
                  </div>
                  <p className="mt-5 text-sm uppercase tracking-[0.22em] text-slate-400">
                    Unified Through Coral SQL
                  </p>
                  <p className="mt-3 max-w-xl text-base leading-7 text-slate-300">
                    Ball Owl combines your tasks, calendar, preferences, and GitHub activity into one decision-making surface.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="rounded-[28px] border border-white/10 bg-slate-950/50 p-5">
                    <div className="text-sm uppercase tracking-[0.22em] text-cyan-200">Current read</div>
                    <div className="mt-4 space-y-3 text-lg leading-8 text-slate-50">
                      {loading ? (
                        <p>Loading live recommendation...</p>
                      ) : error ? (
                        <p className="text-rose-300">{error}</p>
                      ) : (
                        <>
                          <p>Good evening, {displayName}.</p>
                          <p>
                            You have {pendingTasks} pending task{pendingTasks === 1 ? "" : "s"}, {upcomingEvents} upcoming event{upcomingEvents === 1 ? "" : "s"}, and {githubContextLine}.
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <StatPill label="Pending tasks" value={`${pendingTasks}`} />
                    <StatPill label="Upcoming events" value={`${upcomingEvents}`} />
                    <StatPill label="GitHub" value={githubActivityToday} />
                    <StatPill label="Focus style" value={focusStyle} />
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="space-y-4"
            >
              <InfoCard title="AI Recommendation">
                <div className="space-y-4">
                  {aiLoading ? (
                    <p className="text-sm text-slate-400">Loading AI recommendation...</p>
                  ) : aiError ? (
                    <div className="space-y-3">
                      <p className="text-sm text-rose-300">{aiError}</p>
                      <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                        <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Fallback recommendation</div>
                        <p className="mt-2 text-lg font-medium leading-tight text-slate-50">Start your next pending task.</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                        <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Recommendation</div>
                        <p className="mt-2 text-lg font-medium leading-tight text-slate-50">{aiRecommendation}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                        <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Why</div>
                        <p className="mt-2 text-sm leading-7 text-slate-200">{aiReasoning}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                        <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Suggested Next Action</div>
                        <p className="mt-2 text-sm leading-7 text-slate-200">{aiNextAction}</p>
                      </div>
                    </>
                  )}
                </div>
              </InfoCard>

              <InfoCard title="Recommended Next Action" subtitle="This is generated live from Coral-backed data.">
                <div className="space-y-3">
                  <p className="text-2xl font-medium leading-tight text-slate-50">
                    {recommendation}
                  </p>
                  <p className="text-sm text-slate-400">Next task: {nextTask}</p>
                  <p className="text-sm text-slate-400">
                    Recommendation context comes from calendar, tasks, preferences, and GitHub activity.
                  </p>
                </div>
              </InfoCard>

              <InfoCard title="Why this recommendation?" subtitle="Derived from live source data.">
                <ul className="space-y-2 text-sm leading-7 text-slate-200">
                  <li>• {pendingTasks} pending tasks</li>
                  <li>• {data?.eventSoon ? `Event in about ${data?.minutesToNextEvent ?? 0} minutes` : "No events in the next 2 hours"}</li>
                  <li>• {data?.githubAvailable ? (data?.hasGithubToday ? "GitHub activity detected today" : "GitHub inactive today") : "GitHub unavailable"}</li>
                  <li>• Preferred focus style: {focusStyle}</li>
                </ul>
              </InfoCard>

              <InfoCard title="Source Graph" subtitle="Unified through Coral SQL">
                <div className="grid grid-cols-3 gap-3 text-center text-sm">
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 text-slate-100">Ball Owl</div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 text-slate-100">Google Calendar</div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 text-slate-100">GitHub</div>
                </div>
              </InfoCard>
            </motion.div>
          </section>

          <section className="grid gap-5 lg:grid-cols-3">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.08 }}>
              <InfoCard title="Pending Tasks" subtitle="Live from ballowl.tasks">
                <div className="space-y-3 text-sm text-slate-200 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                  {data?.tasks?.length ? (
                    data.tasks.map((task, index) => (
                      <div key={`${task.title ?? "task"}-${index}`} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                        <div className="font-medium text-slate-50">{task.title ?? "Untitled task"}</div>
                        <div className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">{task.status ?? "pending"}</div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400">No pending tasks found.</p>
                  )}
                </div>
              </InfoCard>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}>
              <InfoCard title="Upcoming Events" subtitle="Live from Google Calendar via Coral">
                <div className="space-y-3 text-sm text-slate-200 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                  {data?.events?.length ? (
                    data.events.map((event, index) => (
                      <div key={`${event.summary ?? "event"}-${index}`} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                        <div className="font-medium text-slate-50">{event.summary ?? "Untitled event"}</div>
                        <div className="mt-1 text-slate-400">{formatDateTime(event.start_date_time)}</div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400">No upcoming confirmed events.</p>
                  )}
                </div>
              </InfoCard>
            </motion.div>

            {githubSectionVisible ? (
              <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.12 }}>
                <InfoCard title="Your Recent GitHub Activity" subtitle="Authenticated GitHub data via Coral">
                  <div className="space-y-3 text-sm text-slate-200 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                    {data?.githubEvents?.length ? (
                      data.githubEvents.map((event, index) => {
                        const repoBaseName = event.repo__name ? event.repo__name.split("/")[1] || event.repo__name : "repository";
                        return (
                          <div key={`${event.id ?? index}`} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                            <div className="font-medium text-slate-50">
                              {formatGithubEventText(event)}{" "}
                              {event.repo__name ? (
                                <a href={`https://github.com/${event.repo__name}`} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 hover:underline">
                                  {repoBaseName}
                                </a>
                              ) : "repository"}
                            </div>
                            <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">{formatGithubTime(event.created_at)}</div>
                          </div>
                        );
                      })
                    ) : data?.githubRepositories?.length ? (
                      data.githubRepositories.map((repo, index) => {
                        const repoBaseName = repo.full_name ? repo.full_name.split("/")[1] || repo.full_name : "repository";
                        return (
                          <div key={`${repo.full_name ?? repo.html_url ?? index}`} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                            <div className="font-medium text-slate-50">
                              Updated repository{" "}
                              {repo.full_name ? (
                                <a href={`https://github.com/${repo.full_name}`} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 hover:underline">
                                  {repoBaseName}
                                </a>
                              ) : "repository"}
                            </div>
                            <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">{formatGithubTime(repo.updated_at ?? repo.pushed_at)}</div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-slate-400">No recent GitHub activity found.</p>
                    )}
                  </div>
                </InfoCard>
              </motion.div>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}