// Shared loading, empty and error blocks so every page fails the same way.
import type { ReactNode } from "react";

interface SkeletonFeedProps {
  count?: number;
}

export const SkeletonFeed = ({ count = 2 }: SkeletonFeedProps) => (
  <div className="skeleton-feed" aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <div className="skeleton-card" key={i}>
        <div className="skeleton-cover" />
        <div className="skeleton-body">
          <div className="skeleton-row">
            <div className="skeleton-avatar" />
            <div className="skeleton-line" style={{ width: "38%" }} />
          </div>
          <div className="skeleton-line" style={{ width: "82%", height: 18 }} />
          <div className="skeleton-line" style={{ width: "94%" }} />
          <div className="skeleton-line" style={{ width: "64%" }} />
        </div>
      </div>
    ))}
  </div>
);

interface EmptyStateProps {
  icon?: string;
  title?: string;
  body?: string;
  action?: ReactNode;
  note?: string;
}

export const EmptyState = ({
  icon = "bi-journal-x",
  title = "Nothing here yet",
  body = "",
  action = null,
  note = "",
}: EmptyStateProps) => (
  <div className="state-block">
    <div className="state-icon">
      <i className={`bi ${icon}`} />
    </div>
    <h3>{title}</h3>
    {body ? <p>{body}</p> : null}
    {action ? <div className="state-actions">{action}</div> : null}
    {note ? <div className="state-note">{note}</div> : null}
  </div>
);

interface ErrorStateProps {
  title?: string;
  body?: string;
  onRetry?: (() => void) | null;
  note?: string;
}

export const ErrorState = ({
  title = "We couldn't load this page",
  body = "The server did not answer. Your connection looks fine, so it is on our side.",
  onRetry = null,
  note = "",
}: ErrorStateProps) => (
  <div className="state-block">
    <div className="state-icon">
      <i className="bi bi-exclamation-triangle" />
    </div>
    <h3>{title}</h3>
    <p>{body}</p>
    {onRetry ? (
      <div className="state-actions">
        <button type="button" className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50" onClick={onRetry}>
          Try again
        </button>
      </div>
    ) : null}
    {note ? <div className="state-note">{note}</div> : null}
  </div>
);
