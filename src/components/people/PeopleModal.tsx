import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { initialsOf } from "../../lib/formatDate";

export interface Person {
  _id: string;
  username: string;
  bio?: string;
  profilePhoto?: { url?: string };
}

export interface PeoplePage {
  total: number;
  people: Person[];
}

interface PeopleModalProps {
  title: string;
  emptyText: string;
  load: (page: number) => Promise<PeoplePage>;
  onClose: () => void;
}

const PeopleModal = ({ title, emptyText, load, onClose }: PeopleModalProps) => {
  const [people, setPeople] = useState<Person[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);

  const more = useCallback(async () => {
    setBusy(true);
    setFailed(false);
    try {
      const next = page + 1;
      const data = await load(next);
      setPeople((prev) => {
        const seen = new Set(prev.map((p) => p._id));
        return [...prev, ...data.people.filter((p) => !seen.has(p._id))];
      });
      setTotal(data.total);
      setPage(next);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }, [load, page]);

  useEffect(() => {
    more();
    // first page only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[rgba(23,24,26,0.45)] p-6 max-[820px]:items-end max-[820px]:p-0"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-[460px] flex-col overflow-hidden rounded-lg border border-solid border-line bg-surface shadow-[0_20px_60px_rgba(23,24,26,0.2)] max-[820px]:max-h-[85vh] max-[820px]:max-w-none max-[820px]:rounded-b-none max-[820px]:rounded-t-[18px]"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-solid border-line px-5 py-4">
          <h2 className="font-display text-[18px] font-bold tracking-[-0.01em] text-ink">
            {title}
            {total > 0 && <span className="ml-2 text-[14px] font-medium text-muted">{total}</span>}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-pill border-0 bg-chip text-[14px] text-ink"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="overflow-y-auto px-2 py-2">
          {people.map((p) => (
            <Link
              key={p._id}
              to={`/profile/${p._id}`}
              onClick={onClose}
              className="flex items-center gap-3 rounded-sm px-3 py-[10px] hover:bg-chip"
            >
              <span className="inline-flex h-10 w-10 flex-none items-center justify-center overflow-hidden rounded-pill bg-accent-soft">
                {p.profilePhoto?.url ? (
                  <img src={p.profilePhoto.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="font-display text-[14px] font-bold tracking-normal text-accent">
                    {initialsOf(p.username)}
                  </span>
                )}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[15px] font-semibold text-ink">{p.username}</span>
                {p.bio ? <span className="truncate text-[13px] text-muted">{p.bio}</span> : null}
              </span>
            </Link>
          ))}

          {!busy && !failed && people.length === 0 && (
            <p className="px-4 py-8 text-center text-[14px] text-muted">{emptyText}</p>
          )}
          {busy && (
            <p className="px-4 py-6 text-center text-[14px] text-muted">Loading...</p>
          )}
          {failed && (
            <div className="flex flex-col items-center gap-3 px-4 py-6 text-[14px] text-muted">
              <span>We couldn't load this list.</span>
              <button
                type="button"
                onClick={more}
                className="h-10 cursor-pointer rounded-pill border border-solid border-line bg-surface px-5 text-[14px] font-medium text-ink"
              >
                Try again
              </button>
            </div>
          )}
          {!busy && !failed && people.length < total && (
            <div className="flex justify-center px-4 py-3">
              <button
                type="button"
                onClick={more}
                className="h-10 cursor-pointer rounded-pill border border-solid border-line bg-surface px-5 text-[14px] font-medium text-ink"
              >
                Show more
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PeopleModal;
