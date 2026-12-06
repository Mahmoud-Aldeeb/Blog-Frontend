import { useEffect, useRef, useState } from "react";

/** The post draft kept in localStorage while the compose page is open. */
export interface Draft {
  title: string;
  excerpt: string;
  description: string;
  category: string;
  savedAt: number;
  image?: string;
}

export type SaveState = "idle" | "saving" | "saved";

/** A data URL larger than this is not worth keeping in localStorage. */
const MAX_STORED_IMAGE = 1.4 * 1024 * 1024;

const DEBOUNCE_MS = 600;

/** The draft saved on this browser, or null when there is none or it is broken. */
export const readDraft = (key: string): Draft | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft | null;
    return draft && (draft.title || draft.description || draft.excerpt) ? draft : null;
  } catch {
    localStorage.removeItem(key);
    return null;
  }
};

export const clearDraft = (key: string): void => localStorage.removeItem(key);

interface AutosaveInput {
  key: string;
  /** False until the saved draft has been read, so loading never overwrites it. */
  enabled: boolean;
  values: Pick<Draft, "title" | "excerpt" | "description" | "category">;
  /** Data URL of the picked cover, kept only when it is small enough. */
  image: string | null;
}

/**
 * Writes the draft to localStorage a moment after the last keystroke, and
 * clears it once every field is empty again. Returns what to show in the
 * "saved" indicator.
 */
export const useDraftAutosave = ({ key, enabled, values, image }: AutosaveInput): SaveState => {
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const latest = useRef({ values, image });
  latest.current = { values, image };

  const { title, excerpt, description, category } = values;

  useEffect(() => {
    if (!enabled) return;

    if (!title && !description && !excerpt && !category) {
      clearDraft(key);
      setSaveState("idle");
      return;
    }

    setSaveState("saving");
    const timer = setTimeout(() => {
      try {
        const { values: current, image: cover } = latest.current;
        const draft: Draft = { ...current, savedAt: Date.now() };
        if (cover && cover.length < MAX_STORED_IMAGE) draft.image = cover;
        localStorage.setItem(key, JSON.stringify(draft));
        setSaveState("saved");
      } catch {
        setSaveState("idle");
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [key, enabled, title, excerpt, description, category, image]);

  return saveState;
};
