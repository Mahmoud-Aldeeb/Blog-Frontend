import { Link } from "react-router-dom";
import { useState } from "react";
import type { MouseEvent } from "react";
import "./PostItem.css";
import { formatDate } from "../../lib/formatDate";
import { usePostOverlay } from "./PostOverlay";
import type { Post } from "../../types";

interface PostItemProps {
  post: Post;
  username?: string;
  userId?: string;
}

const PostItem = ({ post, username, userId }: PostItemProps) => {
  const { openPost } = usePostOverlay();
  const [expanded, setExpanded] = useState(false);
  const profileLink = userId
    ? `/profile/${userId}`
    : `/profile/${post?.user?._id}`;
  const description = post?.description || "";
  const canExpand = description.length > 180;

  return (
    <div className="post-item">
      <div className="post-item-inner">
        {/* Post Image with Hover Effect */}
        <div className="post-item-image-container">
          <img
            src={post?.image?.url}
            alt={post?.title}
            className="post-item-image"
          />
          <div className="image-overlay">
            <div className="overlay-content">
              <i className="bi bi-eye-fill"></i>
              <span>View Post</span>
            </div>
          </div>
          <div className="post-category-badge">
            <Link to={`/posts/categories/${post?.category}`}>
              {post?.category}
            </Link>
          </div>
        </div>

        {/* Post Content */}
        <div className="post-item-content">
          {/* Post Meta */}
          <div className="post-meta">
            <div className="post-author">
              <div className="author-avatar">
                {/* Only the author's own photo. Falling back to the logged-in
                    reader's photo put someone else's face on this post. */}
                {post?.user?.profilePhoto?.url ? (
                  <img
                    src={post.user.profilePhoto.url}
                    alt={post?.user?.username || "Author"}
                    className="post-item-image"
                  />
                ) : (
                  <span className="author-avatar-fallback">
                    {(post?.user?.username || username || "?")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                )}
              </div>
              <div className="author-info">
                <span className="author-label">Written by</span>
                <Link
                  // to={`/profile/${post?.user?._id}`}
                  to={profileLink}
                  className="author-name"
                >
                  {username ? username : post?.user?.username}
                </Link>
              </div>
            </div>
            <div className="post-date">
              <i className="bi bi-calendar3"></i>
              <span>{formatDate(post?.createdAt)}</span>
            </div>
          </div>

          {/* Post Title */}
          <h3 className="post-item-title">
            <Link
              to={`/posts/details/${post?._id}`}
              onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                event.preventDefault();
                openPost(post?._id);
              }}
            >
              {post?.title}
            </Link>
          </h3>

          {/* Post Description, opening lines then the rest in place */}
          <p
            className={`post-item-description ${
              expanded ? "is-expanded" : ""
            }`}
          >
            {description}
          </p>
          {canExpand && (
            <button
              type="button"
              className="see-more-btn"
              onClick={() => setExpanded((open) => !open)}
            >
              {expanded ? "See less" : "See more"}
            </button>
          )}

          {/* Post Stats */}
          <div className="post-stats">
            <div className="stat-item">
              <i className="bi bi-heart-fill"></i>
              <span>{post?.likes?.length || 0}</span>
            </div>
            <button
              type="button"
              className="stat-item stat-item-btn"
              onClick={() => openPost(post?._id)}
              title="Read this post and its comments"
            >
              <i className="bi bi-chat-left-fill"></i>
              <span>{post?.commentCount ?? post?.comments?.length ?? 0}</span>
            </button>
          </div>

          {/* Read More Button */}
          <div className="post-actions">
            <Link
              to={`/posts/details/${post?._id}`}
              className="read-more-btn"
              onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                event.preventDefault();
                openPost(post?._id);
              }}
            >
              <span>Read here</span>
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="post-decoration">
          <div className="decoration-dot dot-1"></div>
          <div className="decoration-dot dot-2"></div>
          <div className="decoration-line"></div>
        </div>
      </div>
    </div>
  );
};

export default PostItem;
