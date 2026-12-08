import { useEffect, useRef, useState } from "react";
import { searchUsernames } from "../../services/users";

interface MentionTextareaProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
}

interface Candidate {
  _id: string;
  username: string;
}

/**
 * The @name being typed right before the caret, if there is one. Names can
 * contain spaces, so the fragment runs on through them: "@Mahmoud Aldeeb" is
 * one name to look up, not "@Mahmoud".
 */
const tokenAtCaret = (text: string, caret: number): { query: string; start: number } | null => {
  const before = text.slice(0, caret);
  const match = before.match(/(^|[\s(])@([A-Za-z0-9_.-]+(?: [A-Za-z0-9_.-]+)*)$/);
  if (!match) return null;
  return { query: match[2], start: caret - match[2].length - 1 };
};

/**
 * A comment box that offers usernames once an @ is typed. Choosing one puts
 * the whole name in place of the fragment, spaces and all; the text stays
 * exactly what is sent.
 */
const MentionTextarea = ({ value, onChange, placeholder, className, rows = 4 }: MentionTextareaProps) => {
  const area = useRef<HTMLTextAreaElement>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [active, setActive] = useState(0);
  const [token, setToken] = useState<{ query: string; start: number } | null>(null);

  // Ask for names once the fragment settles, and drop stale answers.
  useEffect(() => {
    if (!token || token.query.length < 1) {
      setCandidates([]);
      return;
    }
    let live = true;
    const timer = window.setTimeout(() => {
      searchUsernames(token.query)
        .then((users) => {
          if (live) {
            setCandidates(users);
            setActive(0);
          }
        })
        .catch(() => live && setCandidates([]));
    }, 200);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [token]);

  const refreshToken = () => {
    const el = area.current;
    if (!el) return;
    setToken(tokenAtCaret(el.value, el.selectionStart ?? 0));
  };

  const choose = (candidate: Candidate) => {
    const el = area.current;
    if (!el || !token) return;
    const caret = el.selectionStart ?? value.length;
    const next = `${value.slice(0, token.start)}@${candidate.username} ${value.slice(caret)}`;
    onChange(next);
    setCandidates([]);
    setToken(null);
    const placed = token.start + candidate.username.length + 2;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(placed, placed);
    });
  };

  const open = candidates.length > 0 && !!token;

  return (
    <div className="relative">
      <textarea
        ref={area}
        placeholder={placeholder}
        className={className}
        value={value}
        rows={rows}
        onChange={(event) => {
          onChange(event.target.value);
          const caret = event.target.selectionStart ?? event.target.value.length;
          setToken(tokenAtCaret(event.target.value, caret));
        }}
        onClick={refreshToken}
        onKeyUp={(event) => {
          if (["ArrowUp", "ArrowDown", "Enter", "Tab", "Escape"].includes(event.key)) return;
          refreshToken();
        }}
        onKeyDown={(event) => {
          if (!open) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((current) => (current + 1) % candidates.length);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((current) => (current - 1 + candidates.length) % candidates.length);
          } else if (event.key === "Enter" || event.key === "Tab") {
            event.preventDefault();
            choose(candidates[active]);
          } else if (event.key === "Escape") {
            setCandidates([]);
            setToken(null);
          }
        }}
      />
      {open && (
        <ul className="mention-list" role="listbox" aria-label="Usernames">
          {candidates.map((candidate, index) => (
            <li key={candidate._id}>
              <button
                type="button"
                className={`mention-option${index === active ? " is-active" : ""}`}
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(candidate);
                }}
              >
                <i className="bi bi-at"></i>
                {candidate.username}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MentionTextarea;
