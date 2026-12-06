import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import ComposerModal from "./ComposerModal";
import type { RootState } from "../../types";

interface ComposerValue {
  isOpen: boolean;
  openComposer: () => void;
  closeComposer: () => void;
}

const ComposerContext = createContext<ComposerValue>({
  isOpen: false,
  openComposer: () => {},
  closeComposer: () => {},
});

/**
 * Owns the "write a post" modal so any screen can open it: the composer box,
 * the Write links, and the old /posts/create-post address.
 */
export const ComposerProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [isOpen, setIsOpen] = useState(false);

  const openComposer = useCallback(() => setIsOpen(true), []);
  const closeComposer = useCallback(() => setIsOpen(false), []);

  // Signing out closes it, so a draft is never published by the next person.
  useEffect(() => {
    if (!user) setIsOpen(false);
  }, [user]);

  return (
    <ComposerContext.Provider value={{ isOpen, openComposer, closeComposer }}>
      {children}
      {isOpen && user && <ComposerModal onClose={closeComposer} />}
    </ComposerContext.Provider>
  );
};

export const useComposer = () => useContext(ComposerContext);
