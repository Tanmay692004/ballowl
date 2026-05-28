import { create } from "zustand";

type AssistantState = {
  selectedIntent: string | null;
  selectedOption: string | null;

  setSelectedIntent: (intent: string | null) => void;
  setSelectedOption: (option: string | null) => void;

  resetFlow: () => void;
};

export const useAssistantStore = create<AssistantState>((set) => ({
  selectedIntent: null,
  selectedOption: null,

  setSelectedIntent: (intent) =>
    set({
      selectedIntent: intent,
    }),

  setSelectedOption: (option) =>
    set({
      selectedOption: option,
    }),

  resetFlow: () =>
    set({
      selectedIntent: null,
      selectedOption: null,
    }),
}));