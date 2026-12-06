import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <section className="relative flex min-h-[70vh] w-full items-center justify-center overflow-hidden px-6 py-12">
      <div className="flex max-w-[520px] flex-col items-center gap-3 text-center">
        <h1 className="text-[34px] tracking-[-0.03em]">Page Not Found</h1>
        <p className="text-[15.5px] text-muted">
          Oops! The page you're looking for seems to have wandered off into the
          digital void.
        </p>

        <div className="mt-2">
          <Link
            to="/"
            className="inline-flex h-11 items-center gap-2 rounded-pill bg-accent px-[22px] text-[15px] font-semibold text-white"
          >
            <span>🏠</span>
            Back to Home
          </Link>

          <button
            className="inline-flex h-11 items-center gap-2 rounded-pill bg-accent px-[22px] text-[15px] font-semibold text-white"
            onClick={() => window.history.back()}
          >
            <span>🔙</span>
            Go Back
          </button>
        </div>
      </div>

      <div className="mt-[6px] text-[13px] text-muted">
        <p>
          If you believe this is an error, please{" "}
          <Link to="/contact">contact us</Link>
        </p>
      </div>
    </section>
  );
};

export default NotFound;
