"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useAssistantStore } from "@/store/assistant-store";
import { userMemory } from "@/data/memory";
import { SubflowPanel } from "./subflow-panel";
import { useEffect, useState } from "react";

const flows: Record<
  string,
  {
    response: string;
    options: string[];
  }
> = {
  "Follow my schedule": {
    response:
      "Alright. Let's see what future-you expected from current-you.",
    options: ["strict mode", "flexible mode", "build a schedule"],
  },

  "Help me focus": {
    response: "Okay. What are we locking in on today?",
    options: ["study", "job prep", "coding", "clean my room"],
  },

  "I need to reset": {
    response:
      "That's okay. We don't need to solve your entire life tonight.",
    options: [
      "clear my head",
      "organize things",
      "small win",
      "talk first",
    ],
  },

  "I just wanna chill": {
    response: "Valid. What kind of chill are we talking?",
    options: [
      "music",
      "background noise",
      "youtube",
      "rawdog existence",
    ],
  },
};

export function AssistantPanel() {
  const selectedIntent = useAssistantStore(
    (state) => state.selectedIntent
  );

  const setSelectedIntent = useAssistantStore(
    (state) => state.setSelectedIntent
  );

  const selectedOption = useAssistantStore(
    (state) => state.selectedOption
  );

  const setSelectedOption = useAssistantStore(
    (state) => state.setSelectedOption
  );

  const resetFlow = useAssistantStore(
    (state) => state.resetFlow
  );

  // local recommendation state for Follow my schedule
  const [loadingRec, setLoadingRec] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<any | null>(null);

  useEffect(() => {
    let mounted = true;

    async function fetchRecommendation() {
      if (selectedIntent !== "Follow my schedule") return;
      setLoadingRec(true);
      setRecError(null);
      try {
        const res = await fetch("/api/assistant/recommendation");
        if (!res.ok) throw new Error(`status:${res.status}`);
        const data = await res.json();
        if (!mounted) return;
        setRecommendation(data);
      } catch (err: any) {
        if (!mounted) return;
        setRecError(err?.message ?? "Failed to fetch recommendation");
      } finally {
        if (mounted) setLoadingRec(false);
      }
    }

    fetchRecommendation();

    return () => {
      mounted = false;
    };
  }, [selectedIntent]);

  if (!selectedIntent) return null;

  const currentFlow = flows[selectedIntent];

  // Prevent crashes if key doesn't exist
  if (!currentFlow) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={selectedIntent}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className="
          mt-10
          w-full
          max-w-2xl
          rounded-3xl
          border
          border-zinc-800
          bg-zinc-900/70
          p-6
          backdrop-blur-xl
        "
      >
        <div className="flex items-center justify-between">
          <p className="text-sm tracking-wide text-zinc-500">
            BALL OWL
          </p>

          <button
            onClick={() => resetFlow()}
            className="text-sm text-zinc-500 transition hover:text-zinc-300"
          >
            reset
          </button>
        </div>

        <p className="mt-4 text-lg leading-relaxed text-zinc-100">
          {currentFlow.response}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {currentFlow.options.map((option) => (
            <button
              key={option}
              onClick={() => setSelectedOption(option)}
              className="
                rounded-full
                border
                border-zinc-700
                px-4
                py-2
                text-sm
                text-zinc-200
                transition
                hover:border-violet-400
                hover:bg-violet-500/10
              "
            >
              {option}
            </button>
          ))}
        </div>

        {selectedIntent === "Follow my schedule" && (
          <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
            <p className="text-sm tracking-wide text-emerald-300">RECOMMENDATION</p>

            {loadingRec && <p className="mt-3 text-zinc-300">Loading...</p>}
            {recError && <p className="mt-3 text-sm text-red-400">{recError}</p>}

            {recommendation && (
              <>
                <p className="mt-3 text-zinc-100">{recommendation.message}</p>

                <div className="mt-4">
                  <p className="text-sm text-zinc-400">Upcoming events</p>
                  {Array.isArray(recommendation.events) && recommendation.events.length > 0 ? (
                    <ul className="mt-2 list-inside list-disc text-sm text-zinc-200">
                      {recommendation.events.map((e: any, i: number) => (
                        <li key={i}>{e.summary} — {e.start_date_time}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-zinc-500">No upcoming confirmed events.</p>
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-sm text-zinc-400">Pending tasks</p>
                  {Array.isArray(recommendation.tasks) && recommendation.tasks.length > 0 ? (
                    <ul className="mt-2 list-inside list-disc text-sm text-zinc-200">
                      {recommendation.tasks.map((t: any, i: number) => (
                        <li key={i}>{t.title ?? JSON.stringify(t)}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-zinc-500">No pending tasks.</p>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {selectedIntent === "Help me focus" && (
          <SubflowPanel
            title="Cleaning Mode"
            description={`Last time you cleaned while listening to ${userMemory.cleaning.podcast}. Wanna do that again, play some ${userMemory.cleaning.musicGenre}, or rawdog the cleaning arc?`}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}