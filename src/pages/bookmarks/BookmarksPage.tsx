import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import PostList from "../../components/posts/PostList";
import { SkeletonFeed, ErrorState } from "../../components/ui/States";
import { fetchBookmarksPage } from "../../services/posts";
import type { Post, RootState } from "../../types";

const BookmarksPage = () => {
  const token = useSelector((state: RootState) => state.auth.user?.token);
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const loadPage = useCallback(
    async (nextPage: number, reset: boolean) => {
      if (!token || (busy.current && !reset)) return;
      busy.current = true;
      if (reset) setLoading(true);
      setFailed(false);
      try {
        const data = await fetchBookmarksPage(nextPage, token);
        setPosts((prev) => {
          const base = reset ? [] : prev;
          const seen = new Set(base.map((p) => p._id));
          return [...base, ...data.results.filter((p) => !seen.has(p._id))];
        });
        setPage(nextPage);
        setHasMore(data.hasMore);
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

  return (
    <div className="page-wrapper">
      <div className="bookmarks-page">
        <h1 className="notif-title">Saved posts</h1>
        <p className="bookmarks-intro">
          Posts you kept to read again. Only you can see this list.
        </p>

        {loading ? (
          <SkeletonFeed count={3} />
        ) : failed && posts.length === 0 ? (
          <ErrorState
            title="We couldn't load your saved posts"
            body="The server did not answer. Your saved posts are still there."
            note="Nothing was lost."
            onRetry={() => loadPage(1, true)}
          />
        ) : posts.length === 0 ? (
          <div className="bookmarks-empty">
            <i className="bi bi-bookmark"></i>
            <h3>Nothing saved yet</h3>
            <p>Tap the bookmark on any post to keep it here for later.</p>
          </div>
        ) : (
          <>
            <PostList oneColumn posts={posts} />
            {hasMore && !failed && (
              <div ref={sentinel} className="mt-7">
                <SkeletonFeed count={1} />
              </div>
            )}
            {!hasMore && <p className="search-end">That is everything you saved.</p>}
          </>
        )}
      </div>
    </div>
  );
};

export default BookmarksPage;
