import { useMemo, useState, type ReactNode } from "react";

export type SortDir = "asc" | "desc";

export interface TableState<T> {
  query: string;
  setQuery: (value: string) => void;
  sortKey: string;
  sortDir: SortDir;
  toggleSort: (key: string) => void;
  rows: T[];
  total: number;
}

interface TableOptions<T> {
  /** True when the row matches the already lowercased search text. */
  matches: (row: T, query: string) => boolean;
  /** How to read the value behind each sortable column. */
  sorters: Record<string, (row: T) => string | number>;
  initialSort: string;
  initialDir?: SortDir;
}

/** Search and sort state for one admin table. */
export function useTableState<T>(rows: T[], options: TableOptions<T>): TableState<T> {
  const { matches, sorters, initialSort, initialDir = "desc" } = options;
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState(initialSort);
  const [sortDir, setSortDir] = useState<SortDir>(initialDir);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const found = needle ? rows.filter((row) => matches(row, needle)) : rows.slice();
    const read = sorters[sortKey];
    if (read) {
      found.sort((left, right) => {
        const a = read(left);
        const b = read(right);
        const order =
          typeof a === "number" && typeof b === "number"
            ? a - b
            : String(a).localeCompare(String(b), undefined, { sensitivity: "base", numeric: true });
        return sortDir === "asc" ? order : -order;
      });
    }
    return found;
  }, [rows, query, sortKey, sortDir, matches, sorters]);

  const toggleSort = (key: string) => {
    if (key === sortKey) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
      return;
    }
    setSortKey(key);
    setSortDir("asc");
  };

  return { query, setQuery, sortKey, sortDir, toggleSort, rows: visible, total: rows.length };
}

export const PageHead = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-4 max-[820px]:items-start">
    <div>
      <h1 className="font-display text-[24px] font-bold tracking-[-0.02em] text-ink">{title}</h1>
      {subtitle && <p className="mt-[3px] text-[14px] text-muted">{subtitle}</p>}
    </div>
    {children}
  </div>
);

/** Search box, count and whatever buttons the page adds. */
export const Toolbar = ({
  state,
  placeholder,
  unit,
  children,
}: {
  state: TableState<unknown>;
  placeholder: string;
  unit: string;
  children?: ReactNode;
}) => (
  <div className="mb-3 flex flex-wrap items-center gap-[10px]">
    <div className="relative flex items-center max-[820px]:w-full">
      <i className="bi bi-search pointer-events-none absolute left-[13px] text-[13px] text-muted"></i>
      <input
        type="search"
        value={state.query}
        onChange={(event) => state.setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-[40px] w-[280px] rounded-[9px] border border-line bg-surface py-2 pl-[36px] pr-3 text-[14px] text-ink placeholder:text-[#9a9ea2] focus:border-accent focus:outline-none max-[820px]:w-full"
      />
    </div>
    <span className="inline-flex h-8 items-center gap-[7px] rounded-pill border border-line bg-surface px-[13px] text-[13px] text-body">
      <i className="bi bi-filter-circle"></i>
      {state.rows.length} of {state.total} {unit}
    </span>
    {children}
  </div>
);

export const SortHead = ({
  label,
  sortKey,
  state,
  className,
}: {
  label: string;
  sortKey: string;
  state: TableState<unknown>;
  className?: string;
}) => {
  const active = state.sortKey === sortKey;
  return (
    <th
      className={className}
      aria-sort={active ? (state.sortDir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button type="button" className="sort" onClick={() => state.toggleSort(sortKey)}>
        {label}
        <span className="sort-mark">{active ? (state.sortDir === "asc" ? "\u25B2" : "\u25BC") : "\u2195"}</span>
      </button>
    </th>
  );
};

export const EmptyBlock = ({ icon, title, text }: { icon: string; title: string; text: string }) => (
  <div className="flex flex-col items-center gap-1 px-6 py-14 text-center">
    <i className={`${icon} text-[22px] text-muted`}></i>
    <p className="mt-1 font-display text-[16px] font-bold text-ink">{title}</p>
    <p className="text-[13.5px] text-muted">{text}</p>
  </div>
);
