import { useEffect, useRef } from "react";
import type { ChangeEvent } from "react";

interface WritingLineProps {
  id?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

/**
 * A textarea that grows with what is written in it, so the compose page reads
 * like a finished post instead of a box with a scrollbar.
 */
const WritingLine = ({ id, value, onChange, className, placeholder, autoFocus }: WritingLineProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      id={id}
      ref={ref}
      rows={1}
      className={className}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      autoFocus={autoFocus}
      spellCheck="true"
    />
  );
};

export default WritingLine;
