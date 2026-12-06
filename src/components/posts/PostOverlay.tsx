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
import { formatDate } from "../../lib/formatDate";
import { fetchSinglePost, toggleLikePost } from "../../redux/apiCalls/postApiCall";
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
  const wordCount = loaded?.description
    ? loaded.description.trim().split(/\s+/).length
    : 0;
  const readTime = Math.max(1, Math.round(wordCount / 200));

  return (
    <div className="post-overlay" role="dialog" aria-modal="true">
      <button
        type="button"
        className="post-overlay-backdrop"
        aria-label="Close post"
        onClick={onClose}
      />
      <div className="post-overlay-panel">
        <div className="post-overlay-top">
          <button type="button" className="post-overlay-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
            Close
          </button>
        </div>

        <div className="post-overlay-scroll">
          {!loaded ? (
            <div className="post-overlay-loading">Loading the post...</div>
          ) : (
            <>
              {loaded?.image?.url && (
                <div className="post-overlay-cover">
                  <img src={loaded.image.url} alt={loaded.title} />
                  <div className="post-category-badge">
                    <Link to={`/posts/categories/${loaded.category}`}>
                      {loaded.category}
                    </Link>
                  </div>
                </div>
              )}

              <div className="post-overlay-body">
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
                          {(loaded?.user?.username || "?").charAt(0).toUpperCase()}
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
                    className="post-overlay-open-page"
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

                <div className="post-description post-overlay-text">
                  {loaded.description
                    ?.split("\n")
                    .filter((paragraph) => paragraph.trim() !== "")
                    .map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                </div>

                <div className="post-actions">
                  <div className="like-section">
                    <button
                      className={`like-btn ${
                        user && loaded?.likes?.includes(user?._id) ? "liked" : ""
                      }`}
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
                  </div>
                  <span className="post-overlay-comment-count">
                    {loaded?.comments?.length || 0} Comments
                  </span>
                </div>

                <div className="post-overlay-comments">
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
