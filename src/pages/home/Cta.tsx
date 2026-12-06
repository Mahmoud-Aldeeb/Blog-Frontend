import React from "react";
import { Link } from "react-router-dom";
import "./cta.css";
import "./buttons.css";

const ctaButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-pill px-5 text-[15px] font-semibold transition-[background-color,border-color] duration-150";

const Cta = () => {
  return (
    <section className="pb-6 pt-14 max-[820px]:pb-4 max-[820px]:pt-10" aria-label="Call to action">
      <div className="mx-auto w-full max-w-wide px-6 max-[820px]:px-4">
        <div className="flex flex-wrap items-center justify-between gap-7 rounded-[22px] bg-accent p-10 max-[820px]:rounded-lg max-[820px]:p-6">
          <div>
            <h2 className="text-[28px] tracking-[-0.025em] text-white max-[820px]:text-[22px]">
              Got something you just fixed?
            </h2>
            <p className="mt-2 max-w-[46ch] text-[15.5px] text-[rgba(255,255,255,0.82)]">
              Write it down while it is fresh. A short post saves the next
              person the same afternoon.
            </p>
          </div>
          <div className="flex flex-wrap gap-[10px]">
            <Link
              to="/register"
              className={`${ctaButton} border border-white bg-white px-[22px] text-accent-ink hover:border-[#f4f1ea] hover:bg-[#f4f1ea]`}
              aria-label="Create an account"
            >
              <span>Create an account</span>
            </Link>
            <Link
              to="/posts"
              className={`${ctaButton} border border-[rgba(255,255,255,0.4)] bg-transparent text-white hover:border-[rgba(255,255,255,0.6)] hover:bg-[rgba(255,255,255,0.1)]`}
              aria-label="Read the posts"
            >
              <span>Read the posts</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Cta;
