import { create } from "zustand";

type AssistantState = {
  selectedIntent: string | null;

  setSelectedIntent: (intent: string) => void;
};

export const useAssistantStore = create<AssistantState>((set) => ({
  selectedIntent: null,

  setSelectedIntent: (intent) =>
    set({
      selectedIntent: intent,
    }),
}));