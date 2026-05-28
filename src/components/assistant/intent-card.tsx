"use client";

import { useAssistantStore } from "@/store/assistant-store";

type IntentCardProps = {
  title: string;
  description: string;
};

export function IntentCard({
  title,
  description,
}: IntentCardProps) {
  const setSelectedIntent = useAssistantStore(
    (state) => state.setSelectedIntent
  );

  return (
    <button
      onClick={() => setSelectedIntent(title)}
      className="
        group
        w-full
        rounded-3xl
        border
        border-zinc-800
        bg-zinc-900/50
        p-5
        text-left
        transition-all
        hover:border-violet-500/50
        hover:bg-zinc-900
      "
    >
      <h3 className="text-lg font-semibold text-white">
        {title}
      </h3>

      <p className="mt-2 text-sm text-zinc-400">
        {description}
      </p>
    </button>
  );
}