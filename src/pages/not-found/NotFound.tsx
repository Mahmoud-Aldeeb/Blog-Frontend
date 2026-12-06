import { Link, useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <section className="flex min-h-[70vh] w-full items-center justify-center px-6 py-16">
      <div className="w-full max-w-[520px]">
        <p className="font-display text-[96px] font-bold leading-none tracking-[-0.04em] text-accent max-[820px]:text-[72px]">
          404
        </p>

        <h1 className="mt-5 text-[28px] font-bold tracking-[-0.02em] text-ink max-[820px]:text-[24px]">
          This page is not here.
        </h1>

        <p className="mt-3 text-[16px] leading-[1.6] text-muted">
          The address may be out of date, or the page may have moved. The posts
          are still where they were.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="inline-flex h-11 items-center rounded-pill bg-accent px-[22px] text-[15px] font-semibold text-white"
          >
            Back to home
          </Link>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex h-11 items-center px-2 text-[15px] font-semibold text-muted hover:text-ink"
          >
            Go back
          </button>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
