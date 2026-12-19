import { createContext, useContext } from "react";

// Keep context identity outside the refreshed dialog component module.
export const BriefContext = createContext<((event?: unknown, page?: string) => void) | null>(null);

export function useOpenBrief() {
  const open = useContext(BriefContext);
  if (!open) throw new Error("BriefProvider is required");
  return open;
}

/** Width of the seated robot in the brief dialog; the warm-up and the dialog must ask for the same picture. */
export const BRIEF_ROBOT_SIZES = "(max-width: 640px) 128px, 220px";
