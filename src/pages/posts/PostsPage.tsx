import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import "./posts-page.css";
import PostList from "../../components/posts/PostList";
import CategoryFilter from "../../components/posts/CategoryFilter";
import PeopleToFollow from "../../components/people/PeopleToFollow";
import { useDispatch, useSelector } from "react-redux";
import { getPostsCount } from "../../redux/apiCalls/postApiCall";
import { fetchCategory } from "../../redux/apiCalls/categoryApiCall";
import { SkeletonFeed, ErrorState } from "../../components/ui/States";
import { POST_PER_PAGE, fetchPostsPage } from "../../services/posts";
import { fetchFollowing } from "../../services/users";
import type { AppDispatch, Person, Post, RootState } from "../../types";

// Survives a trip to a post and back, so Back lands where he left off.
interface FeedCache {
  key: string;
  posts: Post[];
  page: number;
  hasMore: boolean;
  scrollY: number;
}
let cache: FeedCache | null = null;

const PostsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [params, setParams] = useSearchParams();
  const category = params.get("category");
  const key = category ?? "";

  const { postsCount } = useSelector((state: RootState) => state.post);
  const { categories } = useSelector((state: RootState) => state.category);
  const { user } = useSelector((state: RootState) => state.auth);

  const restored = cache && cache.key === key ? cache : null;
  const [posts, setPosts] = useState<Post[]>(restored?.posts ?? []);
  const [page, setPage] = useState<number>(restored?.page ?? 0);
  const [hasMore, setHasMore] = useState<boolean>(restored?.hasMore ?? true);
  const [loading, setLoading] = useState<boolean>(!restored);
  const [failed, setFailed] = useState<boolean>(false);
  const requestId = useRef(0);
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const live = useRef({ key, posts, page, hasMore });
  live.current = { key, posts, page, hasMore };

  const loadPage = useCallback(
    async (nextPage: number, reset: boolean) => {
      if (busy.current && !reset) return;
      busy.current = true;
      const id = ++requestId.current;
      setFailed(false);
      if (reset) setLoading(true);
      try {
        const data = await fetchPostsPage({ pageNumber: nextPage, category: category ?? undefined });
        if (id !== requestId.current) return;
        setPosts((prev) => {
          const base = reset ? [] : prev;
          const seen = new Set(base.map((p) => p._id));
          return [...base, ...data.filter((p) => !seen.has(p._id))];
        });
        setPage(nextPage);
        setHasMore(data.length === POST_PER_PAGE);
      } catch {
        if (id === requestId.current) setFailed(true);
      } finally {
        if (id === requestId.current) {
          busy.current = false;
          setLoading(false);
        }
      }
    },
    [category]
  );

  // First page, and again whenever the filter changes.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current && restored) {
      firstRun.current = false;
      requestAnimationFrame(() => window.scrollTo(0, restored.scrollY));
      return;
    }
    firstRun.current = false;
    busy.current = false;
    setPosts([]);
    setPage(0);
    setHasMore(true);
    window.scrollTo(0, 0);
    loadPage(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    dispatch(getPostsCount());
    dispatch(fetchCategory());
  }, [dispatch]);

  // Remember the feed on the way out.
  useEffect(() => {
    return () => {
      const l = live.current;
      cache = {
        key: l.key,
        posts: l.posts,
        page: l.page,
        hasMore: l.hasMore,
        scrollY: window.scrollY,
      };
    };
  }, []);

  // Load the next page as the bottom comes into view.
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

  // Who the reader already follows, so the side column only suggests new people.
  const [followed, setFollowed] = useState<string[]>([]);
  useEffect(() => {
    if (!user?.token || !user._id) return;
    fetchFollowing(user._id, 1)
      .then((page) => setFollowed(page.people.map((p) => p._id)))
      .catch(() => undefined);
  }, [user?._id, user?.token]);

  // Suggestions come from the writers on this page, never from a guess list.
  const suggestions = useMemo<Person[]>(() => {
    const seen = new Set<string>();
    const people: Person[] = [];
    for (const post of posts) {
      const writer = post.user;
      if (!writer || typeof writer === "string") continue;
      if (writer._id === user?._id || followed.includes(writer._id) || seen.has(writer._id)) continue;
      seen.add(writer._id);
      people.push({
        _id: writer._id,
        username: writer.username,
        profilePhoto: writer.profilePhoto,
      });
      if (people.length === 5) break;
    }
    return people;
  }, [posts, followed, user?._id]);

  const choose = (next: string | null) => {
    if (next) setParams({ category: next });
    else setParams({});
  };

  const header = (
    <div className="posts-page-header">
      <div className="header-content">
        <h1 className="page-title">{category ? category : "All posts"}</h1>
        <p className="page-subtitle">
          {category
            ? `Posts filed under ${category}`
            : "Discover amazing content from our community of writers"}
        </p>
        {!category && postsCount !== null && (
          <div className="inline-flex h-[30px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid border-transparent bg-chip px-[14px] text-[13px] font-medium text-body self-start mt-1">
            <i className="bi bi-journal-text"></i>
            <span>{postsCount} posts</span>
          </div>
        )}
      </div>

      <div className="header-decoration">
        <div className="decoration-dot dot-1"></div>
        <div className="decoration-dot dot-2"></div>
        <div className="decoration-line"></div>
      </div>
    </div>
  );

  const showInitialError = failed && posts.length === 0;

  return (
    <div className="posts-page-wrapper page-wrapper">
      {header}

      <section className="posts-page-container">
        <div className="main-content">
          {/* Phones and tablets keep the sideways chip row; desktop uses the side column. */}
          <div className="feed-chips">
            <CategoryFilter categories={categories} active={category} onChange={choose} />
          </div>

          <div className="pt-6 max-[820px]:pt-4">
            {loading ? (
              <SkeletonFeed count={4} />
            ) : showInitialError ? (
              <ErrorState
                title="We couldn't load the posts"
                body="The server did not answer. Your connection looks fine, so it is on our side."
                note="Nothing was lost. Every post is still saved."
                onRetry={() => loadPage(1, true)}
              />
            ) : (
              <>
                <div className="posts-feed">
                <PostList
                  oneColumn
                  posts={posts}
                  emptyTitle={category ? `Nothing in ${category} yet` : undefined}
                  emptyBody={category ? "Try another category, or write the first one." : undefined}
                />
                </div>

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
                    You're all caught up. That's every post{category ? ` in ${category}` : ""}.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="posts-side">
          <CategoryFilter
            categories={categories}
            active={category}
            onChange={choose}
            variant="column"
          />
          <PeopleToFollow people={suggestions} />
        </aside>
      </section>
    </div>
  );
};

export default PostsPage;
