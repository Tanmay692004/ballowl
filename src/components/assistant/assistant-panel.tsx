"use client";

import { useAssistantStore } from "@/store/assistant-store";

const responses: Record<string, string> = {
  "Follow my schedule":
    "Alright. Let's see what future-you expected from current-you.",

  "Help me focus":
    "Okay. What are we locking in on today?",

  "I need to reset":
    "That's okay. We don't need to solve your entire life tonight.",

  "I just wanna chill":
    "Valid. What kind of chill are we talking?",
};

export function AssistantPanel() {
  const selectedIntent = useAssistantStore(
    (state) => state.selectedIntent
  );

  if (!selectedIntent) return null;

  return (
    <div className="mt-10 w-full max-w-2xl rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur-xl">

      <p className="text-sm text-zinc-500">
        BALL OWL
      </p>

      <p className="mt-3 text-lg leading-relaxed text-zinc-100">
        {responses[selectedIntent]}
      </p>

    </div>
  );
}