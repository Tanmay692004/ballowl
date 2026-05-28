"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useAssistantStore } from "@/store/assistant-store";
import { userMemory } from "@/data/memory";
import { SubflowPanel } from "./subflow-panel";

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