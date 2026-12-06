import { useEffect, useRef } from "react";

interface CategoryFilterProps {
  categories: { _id: string; title: string }[];
  active: string | null;
  onChange: (category: string | null) => void;
}

const chip =
  "inline-flex h-9 flex-none cursor-pointer items-center whitespace-nowrap rounded-pill border border-solid px-4 text-[14px] font-medium transition-colors duration-150";

const CategoryFilter = ({ categories, active, onChange }: CategoryFilterProps) => {
  const row = useRef<HTMLDivElement>(null);

  // Keep the chosen chip in view when the row scrolls sideways on a phone.
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    el?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active, categories.length]);

  return (
    <div
      role="group"
      aria-label="Filter posts by category"
      className="sticky top-[68px] z-[50] -mx-6 border-b border-line bg-[rgba(250,248,244,0.94)] px-6 py-3 backdrop-blur-[8px] max-[820px]:top-14 max-[820px]:-mx-4 max-[820px]:px-4"
    >
      <div
        ref={row}
        className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <span className="mr-1 inline-flex flex-none items-center gap-[6px] text-[13px] font-medium text-muted">
          <i className="bi bi-sliders"></i>
          <span className="max-[820px]:hidden">Filter</span>
        </span>
        <button
          type="button"
          aria-pressed={active === null}
          onClick={() => onChange(null)}
          className={`${chip} ${
            active === null
              ? "border-accent bg-accent text-white"
              : "border-line bg-surface text-body hover:border-[#d9d1c4]"
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            type="button"
            aria-pressed={active === c.title}
            onClick={() => onChange(c.title)}
            className={`${chip} ${
              active === c.title
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface text-body hover:border-[#d9d1c4]"
            }`}
          >
            {c.title}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;
