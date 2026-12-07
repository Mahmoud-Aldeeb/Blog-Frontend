import LikersButton from "../people/LikersButton";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AddComment from "../comments/AddComment";
import CommentList from "../comments/CommentList";
import { firstLetter, formatDate } from "../../lib/formatDate";
import { fetchSinglePost, toggleLikePost } from "../../redux/apiCalls/postApiCall";
import { useDocumentMeta } from "../../lib/useDocumentMeta";
import type { AppDispatch, AuthUser, Post } from "../../types";

interface PostOverlayValue {
  postId: string | null;
  openPost: (id: string) => void;
  closePost: () => void;
}

const PostOverlayContext = createContext<PostOverlayValue>({
  postId: null,
  openPost: () => {},
  closePost: () => {},
});

export const usePostOverlay = () => useContext(PostOverlayContext);

interface PostsState {
  post: Post | null;
}

interface AuthState {
  user: AuthUser | null;
}

interface PostOverlayCardProps {
  postId: string;
  onClose: () => void;
}

const PostOverlayCard = ({ postId, onClose }: PostOverlayCardProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { post } = useSelector((state: { post: PostsState }) => state.post);
  const { user } = useSelector((state: { auth: AuthState }) => state.auth);

  useEffect(() => {
    dispatch(fetchSinglePost(postId));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [postId, dispatch, onClose]);

  const loaded = post && String(post._id) === String(postId) ? post : null;

  // A post read in the overlay owns the tab title and the preview tags too.
  useDocumentMeta({
    title: loaded?.title ? `${loaded.title} | Blog` : "Blog",
    description:
      loaded?.excerpt ||
      (loaded?.description ? loaded.description.replace(/\s+/g, " ").slice(0, 180) : undefined),
    image: loaded?.image?.url,
    url: loaded ? `${window.location.origin}/posts/details/${loaded._id}` : undefined,
    type: loaded ? "article" : "website",
  });
  const wordCount = loaded?.description
    ? loaded.description.trim().split(/\s+/).length
    : 0;
  const readTime = Math.max(1, Math.round(wordCount / 200));

  return (
    <div className="fixed inset-0 z-[120] flex items-start justify-center px-4 py-8 max-[720px]:p-0" role="dialog" aria-modal="true">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer border-0 bg-[rgba(23,24,26,0.42)]"
        aria-label="Close post"
        onClick={onClose}
      />
      <div className="relative flex max-h-[calc(100vh-64px)] w-[min(760px,100%)] flex-col overflow-hidden rounded-lg bg-paper [box-shadow:0_30px_80px_rgba(23,24,26,0.25)] max-[720px]:h-screen max-[720px]:max-h-screen max-[720px]:w-full max-[720px]:rounded-none">
        <div className="flex justify-end px-3 pt-[10px]">
          <button type="button" className="inline-flex h-[34px] cursor-pointer items-center gap-[6px] rounded-pill border border-solid border-line bg-surface px-3 py-0 font-ui text-[13px] font-semibold text-ink" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
            Close
          </button>
        </div>

        <div className="overflow-y-auto pb-8">
          {!loaded ? (
            <div className="px-6 py-[60px] text-center text-muted">Loading the post...</div>
          ) : (
            <>
              {loaded?.image?.url && (
                <div className="relative mx-6 aspect-[21/9] overflow-hidden rounded bg-chip max-[720px]:mx-4 max-[720px]:aspect-[16/10]">
                  <img
                    src={loaded.image.url}
                    alt={loaded.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="post-category-badge">
                    <Link to={`/posts?category=${encodeURIComponent(loaded.category)}`}>
                      {loaded.category}
                    </Link>
                  </div>
                </div>
              )}

              <div className="mx-auto max-w-[640px] px-6 pt-6 max-[720px]:px-4 max-[720px]:pb-0 max-[720px]:pt-[18px]">
                <div className="post-meta post-overlay-meta">
                  <div className="post-author">
                    <div className="author-avatar">
                      {loaded?.user?.profilePhoto?.url ? (
                        <img
                          src={loaded.user.profilePhoto.url}
                          alt={loaded?.user?.username || "Author"}
                        />
                      ) : (
                        <span className="author-avatar-fallback">
                          {firstLetter(loaded?.user?.username)}
                        </span>
                      )}
                    </div>
                    <div className="author-info">
                      <Link
                        to={`/profile/${loaded?.user?._id}`}
                        className="author-name"
                      >
                        {loaded?.user?.username}
                      </Link>
                      <span className="author-label">
                        {formatDate(loaded?.createdAt)} · {readTime} min read
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/posts/details/${loaded?._id}`}
                    className="inline-flex items-center gap-[6px] text-[13px] text-muted"
                    onClick={onClose}
                  >
                    Open full page
                    <i className="bi bi-arrow-up-right"></i>
                  </Link>
                </div>

                <h1 className="post-title post-overlay-title">{loaded.title}</h1>
                {loaded.excerpt ? (
                  <p className="post-excerpt">{loaded.excerpt}</p>
                ) : null}

                <div className="post-description mt-[18px]">
                  {loaded.description
                    ?.split("\n")
                    .filter((paragraph) => paragraph.trim() !== "")
                    .map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="like-section">
                    <button
                      className={`inline-flex h-[34px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid px-[14px] text-[13.5px] font-medium ${user && loaded?.likes?.includes(user?._id) ? "border-[#f0d5d9] bg-[#fdf2f4] text-like" : "border-line bg-surface text-body hover:border-[#f0d5d9] hover:text-like"}`}
                      onClick={() =>
                        user
                          ? dispatch(toggleLikePost(loaded?._id))
                          : navigate("/login")
                      }
                    >
                      <i
                        className={`bi ${
                          user && loaded?.likes?.includes(user?._id)
                            ? "bi-heart-fill"
                            : "bi-heart"
                        }`}
                      ></i>
                      <span>{loaded?.likes?.length || 0} Likes</span>
                    </button>
                    <LikersButton
                      kind="posts"
                      id={loaded?._id}
                      count={loaded?.likes?.length || 0}
                      className="ml-3 cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
                    />
                  </div>
                  <span className="text-[13px] text-muted">
                    {loaded?.comments?.length || 0} Comments
                  </span>
                </div>

                <div className="mt-[26px] border-t border-line pt-[22px]">
                  {user ? (
                    <AddComment postId={loaded?._id} />
                  ) : (
                    <p className="post-overlay-login">
                      <Link to="/login" onClick={onClose}>
                        Log in
                      </Link>{" "}
                      to add a comment.
                    </p>
                  )}
                  <CommentList comments={loaded?.comments} />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const PostOverlayProvider = ({ children }: { children: ReactNode }) => {
  const [postId, setPostId] = useState<string | null>(null);
  const location = useLocation();
  const lastKey = useRef(location.key);

  const openPost = useCallback((id: string) => {
    if (!id) return;
    window.history.pushState(
      { postOverlay: String(id) },
      "",
      `/posts/details/${id}`
    );
    setPostId(String(id));
  }, []);

  const closePost = useCallback(() => {
    if (window.history.state && window.history.state.postOverlay) {
      window.history.back();
    } else {
      setPostId(null);
    }
  }, []);

  // The browser back button (and any history move) closes the overlay.
  useEffect(() => {
    const onPopState = () => setPostId(null);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // A real route change (a link inside the overlay) closes it too.
  useEffect(() => {
    if (location.key !== lastKey.current) {
      lastKey.current = location.key;
      setPostId(null);
    }
  }, [location.key]);

  return (
    <PostOverlayContext.Provider value={{ openPost, closePost, postId }}>
      {children}
      {postId && <PostOverlayCard postId={postId} onClose={closePost} />}
    </PostOverlayContext.Provider>
  );
};
