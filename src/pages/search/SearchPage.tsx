import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PostList from "../../components/posts/PostList";
import { SkeletonFeed } from "../../components/ui/States";
import { POST_PER_PAGE, fetchSearchPage } from "../../services/posts";
import type { Post } from "../../types";

/** Long enough that a typed word is finished before a request goes out. */
const TYPING_PAUSE_MS = 350;

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get("q") ?? "";
  const [text, setText] = useState(fromUrl);
  const [query, setQuery] = useState(fromUrl);
  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Typing settles into a query, and the query lives in the address so the
  // result can be linked and reloaded.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = text.trim();
      setQuery(next);
      setParams(next ? { q: next } : {}, { replace: true });
    }, TYPING_PAUSE_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const loadPage = useCallback(
    async (nextPage: number, reset: boolean) => {
      if (busy.current && !reset) return;
      if (query.length < 2) {
        setPosts([]);
        setTotal(0);
        setHasMore(false);
        setPage(0);
        return;
      }
      busy.current = true;
      if (reset) setLoading(true);
      setFailed(false);
      try {
        const data = await fetchSearchPage(query, nextPage);
        setPosts((prev) => {
          const base = reset ? [] : prev;
          const seen = new Set(base.map((p) => p._id));
          return [...base, ...data.results.filter((p) => !seen.has(p._id))];
        });
        setTotal(data.total);
        setPage(nextPage);
        setHasMore(data.hasMore && data.results.length === POST_PER_PAGE);
      } catch {
        setFailed(true);
      } finally {
        busy.current = false;
        setLoading(false);
      }
    },
    [query]
  );

  useEffect(() => {
    busy.current = false;
    loadPage(1, true);
  }, [loadPage]);

  // The next page loads as the bottom comes into view, like the feed.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || loading || !hasMore || failed) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !busy.current) loadPage(page + 1, false);
      },
      { rootMargin: "500px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loading, hasMore, failed, page, loadPage]);

  const typed = text.trim().length >= 2;

  return (
    <div className="page-wrapper">
      <div className="search-page">
        <label className="search-field">
          <i className="bi bi-search"></i>
          <input
            ref={input}
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Search posts, words or writers"
            aria-label="Search posts"
            autoFocus
          />
        </label>

        {!typed ? (
          <p className="search-hint">
            Search by the title of a post, a phrase from it, or the name of the writer.
          </p>
        ) : loading && posts.length === 0 ? (
          <div className="mt-6">
            <SkeletonFeed count={3} />
          </div>
        ) : failed && posts.length === 0 ? (
          <p className="search-hint">
            The search did not come back. Check your connection and try again.
          </p>
        ) : posts.length === 0 ? (
          <p className="search-hint">
            Nothing matched "{query}". Try another word, or a writer's name.
          </p>
        ) : (
          <>
            <p className="search-count">
              {total} {total === 1 ? "post" : "posts"} for "{query}"
            </p>
            <PostList oneColumn posts={posts} />
            {hasMore && !failed && (
              <div ref={sentinel} className="mt-7">
                <SkeletonFeed count={1} />
              </div>
            )}
            {!hasMore && (
              <p className="search-end">That is every post that matched.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
