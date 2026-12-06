import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { fetchBookmarkIds, toggleBookmarkPost } from "../../services/posts";
import type { RootState } from "../../types";

interface BookmarksValue {
  isSaved: (postId: string) => boolean;
  toggle: (postId: string) => Promise<void>;
}

const BookmarksContext = createContext<BookmarksValue>({
  isSaved: () => false,
  toggle: async () => undefined,
});

/**
 * Which posts the reader saved. Loaded once after signing in and kept in one
 * place, so every bookmark button on a page agrees with the others.
 */
export const BookmarksProvider = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.user?.token);
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    if (!token) {
      setSaved([]);
      return;
    }
    let live = true;
    fetchBookmarkIds(token)
      .then((ids) => {
        if (live) setSaved(ids);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [token]);

  const toggle = useCallback(
    async (postId: string) => {
      if (!token) return;
      // The button answers at once; a failed save puts it back.
      const before = saved;
      const wasSaved = before.includes(postId);
      setSaved(wasSaved ? before.filter((id) => id !== postId) : [...before, postId]);
      try {
        const result = await toggleBookmarkPost(postId, token);
        setSaved((current) => {
          const without = current.filter((id) => id !== postId);
          return result.bookmarked ? [...without, postId] : without;
        });
      } catch {
        setSaved(before);
      }
    },
    [saved, token]
  );

  const value = useMemo<BookmarksValue>(
    () => ({ isSaved: (postId: string) => saved.includes(postId), toggle }),
    [saved, toggle]
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
};

export const useBookmarks = () => useContext(BookmarksContext);
