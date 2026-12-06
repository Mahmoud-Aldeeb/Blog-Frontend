import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import PostList from "../../components/posts/PostList";
import { SkeletonFeed, ErrorState } from "../../components/ui/States";
import request from "../../utils/request";
import type { Post, RootState } from "../../types";

const POST_PER_PAGE = 6;

// Posts from the people the reader follows. Same scroll behaviour as the main
// feed: six at a time, next batch when the bottom comes into view.
const FollowingPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const lastRequested = useRef(0);
  const sentinel = useRef<HTMLDivElement>(null);
  const token = user?.token;

  const loadPage = useCallback(
    async (nextPage: number, reset: boolean) => {
      if (!token) return;
      // The observer can fire again before React has re-rendered with the new
      // page, so the same page could be asked for twice. This stops that.
      if (!reset && nextPage <= lastRequested.current) return;
      lastRequested.current = nextPage;
      busy.current = true;
      setFailed(false);
      if (reset) setLoading(true);
      try {
        const { data } = await request.get<Post[]>(
          `/api/posts/following?pageNumber=${nextPage}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPosts((prev) => {
          const base = reset ? [] : prev;
          const seen = new Set(base.map((p) => p._id));
          return [...base, ...data.filter((p) => !seen.has(p._id))];
        });
        setPage(nextPage);
        setHasMore(data.length === POST_PER_PAGE);
      } catch {
        setFailed(true);
      } finally {
        busy.current = false;
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    setPosts([]);
    setPage(0);
    setHasMore(true);
    setLoading(true);
    busy.current = false;
    lastRequested.current = 0;
    loadPage(1, true);
  }, [loadPage]);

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

  const header = (
    <div className="posts-page-header">
      <div className="header-content">
        <h1 className="page-title">Following</h1>
        <p className="page-subtitle">
          Posts from the writers you follow, newest first
        </p>
      </div>
    </div>
  );

  if (!user) {
    return (
      <div className="posts-page-wrapper page-wrapper">
        {header}
        <section className="posts-page-container">
          <div className="main-content">
            <div className="flex flex-col items-center gap-4 rounded-lg border border-solid border-line bg-surface px-6 py-14 text-center">
              <i className="bi bi-people text-[28px] text-muted"></i>
              <h2 className="font-display text-[20px] font-bold text-ink">
                Follow writers to fill this page
              </h2>
              <p className="max-w-[42ch] text-[15px] text-muted">
                Log in, then follow anyone whose posts you want to keep up with.
                Their new posts show up here.
              </p>
              <Link
                to="/login"
                className="inline-flex h-11 items-center rounded-pill bg-accent px-6 text-[15px] font-semibold text-white hover:bg-accent-ink"
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const showInitialError = failed && posts.length === 0;

  return (
    <div className="posts-page-wrapper page-wrapper">
      {header}

      <section className="posts-page-container">
        <div className="main-content">
          <div className="pt-6 max-[820px]:pt-4">
            {loading ? (
              <SkeletonFeed count={4} />
            ) : showInitialError ? (
              <ErrorState
                title="We couldn't load your feed"
                body="The server did not answer. Your connection looks fine, so it is on our side."
                note="Nothing was lost."
                onRetry={() => loadPage(1, true)}
              />
            ) : (
              <>
                <PostList
                  posts={posts}
                  emptyTitle="You're not following anyone yet"
                  emptyBody="Follow a writer from their profile and their posts will appear here."
                />

                {hasMore && !failed && posts.length > 0 && (
                  <div ref={sentinel} className="mt-7" aria-live="polite">
                    <SkeletonFeed count={1} />
                  </div>
                )}

                {failed && posts.length > 0 && (
                  <div className="mt-8 flex flex-col items-center gap-3 text-[14px] text-muted">
                    <span>We couldn't load more posts.</span>
                    <button
                      type="button"
                      onClick={() => loadPage(page + 1, false)}
                      className="h-10 cursor-pointer rounded-pill border border-solid border-line bg-surface px-5 text-[14px] font-medium text-ink"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!hasMore && posts.length > 0 && (
                  <p className="mb-2 mt-10 text-center text-[14px] text-muted">
                    You're all caught up.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FollowingPage;
