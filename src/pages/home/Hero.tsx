import React from "react";
import { Link } from "react-router-dom";
import "./hero.css";
import type { Post } from "../../types";

interface HeroProps {
  featured?: Post;
}

const heroButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-pill text-[15px] font-semibold transition-[background-color,border-color,transform,opacity] duration-150";

const Hero = ({ featured }: HeroProps) => {
  const cover = featured?.image?.url;

  return (
    <section className="relative pb-10 pt-14 max-[820px]:pb-6 max-[820px]:pt-7">
      <div className="mx-auto grid w-full max-w-wide grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] items-center gap-12 px-6 max-[980px]:grid-cols-1 max-[980px]:gap-7 max-[820px]:px-4">
        <div>
          <div className="mb-[18px] inline-flex h-[30px] items-center gap-2 rounded-pill bg-accent-soft px-[14px] text-[13px] font-medium text-accent-ink">
            <span>Notes from real projects</span>
          </div>

          <h1 className="text-[46px] font-extrabold leading-[1.06] tracking-[-0.035em] max-[980px]:text-[38px] max-[820px]:text-[32px]">
            <span className="block">Write down what</span>
            <span className="block">
              <span className="text-accent">you actually built</span>
            </span>
          </h1>

          <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.6] text-muted max-[820px]:text-[16px]">
            React, Node, databases and the things that went wrong the first
            time. Short posts from people who shipped the thing.
          </p>

          <div className="mt-[26px] flex flex-wrap gap-[10px]">
            <Link
              to="/posts"
              className={`${heroButton} border border-accent bg-accent px-[22px] text-white hover:border-accent-ink hover:bg-accent-ink active:translate-y-px`}
            >
              <span>Start reading</span>
            </Link>

            <Link
              to="/posts/create-post"
              className={`${heroButton} border border-line bg-surface px-5 text-ink hover:border-[#d9d1c4] hover:bg-white`}
            >
              <span>Write a post</span>
            </Link>
          </div>
        </div>

        <div className="min-w-0">
          {featured ? (
            <Link
              to={`/posts/details/${featured._id}`}
              className="block overflow-hidden rounded-lg border border-line bg-surface [box-shadow:0_1px_2px_rgba(23,24,26,0.04)]"
            >
              <div className="aspect-[4/3] min-h-[180px] overflow-hidden bg-chip">
                {cover ? <img src={cover} alt={featured.title} className="h-full w-full object-cover" /> : null}
              </div>
              <div className="px-[18px] pb-[18px] pt-4">
                <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-muted">
                  Latest post
                </div>
                {/* Two lines reserved: the placeholder above is the same
                    height, so the hero does not move when the post lands. */}
                <h2 className="mt-[6px] min-h-[50px] text-[20px] font-bold leading-[1.25]">
                  {featured.title}
                </h2>
                <div className="mt-[10px] flex items-center gap-2 text-[13px] text-muted">
                  <span>{featured?.user?.username}</span>
                  <span>&middot;</span>
                  <span>
                    {new Date(featured.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="block overflow-hidden rounded-lg border border-line bg-surface [box-shadow:0_1px_2px_rgba(23,24,26,0.04)]">
              <div className="aspect-[4/3] min-h-[180px] overflow-hidden bg-chip" />
              {/* The placeholder keeps the height of the real card: label,
                  a two line title and the meta row. Without it the hero grows
                  when the post arrives and pushes the page down. */}
              <div className="px-[18px] pb-[18px] pt-4">
                <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-muted">
                  Latest post
                </div>
                <div
                  className="skeleton-line mt-[6px]"
                  style={{ width: "94%", height: 25 }}
                />
                <div
                  className="skeleton-line mt-[6px]"
                  style={{ width: "64%", height: 25 }}
                />
                <div
                  className="skeleton-line mt-[10px]"
                  style={{ width: "58%", height: 17 }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
