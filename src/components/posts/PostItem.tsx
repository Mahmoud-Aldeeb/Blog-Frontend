import { Link } from "react-router-dom";
import { useState } from "react";
import type { MouseEvent } from "react";
import "./PostItem.css";
import { firstLetter, formatDate } from "../../lib/formatDate";
import { usePostOverlay } from "./PostOverlay";
import { previewText } from "./PostBody";
import BookmarkButton from "./BookmarkButton";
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
  // The card shows the excerpt the author wrote for it. Posts without one fall
  // back to the body with code blocks, backticks and heading marks taken out.
  const description = post?.excerpt?.trim() || previewText(post?.description || "");
  const canExpand = description.length > 180;

  return (
    <div className="group min-w-0">
      <div className="post-card flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-colors duration-150 group-hover:border-[#ded6c8]">
        {/* Post Image with Hover Effect */}
        <div className="post-card-media relative aspect-[16/9] overflow-hidden bg-chip">
          <img
            src={post?.image?.url}
            alt={post?.title}
            className="h-full w-full object-cover transition-transform duration-[400ms] ease-[ease] group-hover:scale-[1.02]"
          />
          <div className="post-category-badge">
            <Link to={`/posts?category=${encodeURIComponent(post?.category)}`}>
              {post?.category}
            </Link>
          </div>
        </div>

        {/* Post Content */}
        <div className="post-item-content flex flex-1 flex-col gap-[10px] px-5 pb-5 pt-[18px]">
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
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="author-avatar-fallback">
                    {firstLetter(post?.user?.username || username)}
                  </span>
                )}
              </div>
              <div className="author-info">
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
          <h3 className="post-item-title text-[21px] font-bold leading-[1.25] tracking-[-0.02em] max-[820px]:text-[20px]">
            <Link
              to={`/posts/details/${post?._id}`}
              className="text-ink hover:text-accent"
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
            className={`post-item-description text-[15px] leading-[1.55] text-muted ${
              expanded ? "block overflow-visible" : "line-clamp-3"
            }`}
          >
            {description}
          </p>
          {canExpand && (
            <button
              type="button"
              className="mt-[6px] cursor-pointer border-0 bg-transparent p-0 font-ui text-[14px] font-semibold text-accent hover:underline"
              onClick={() => setExpanded((open) => !open)}
            >
              {expanded ? "See less" : "See more"}
            </button>
          )}

          {/* Post Stats */}
          <div className="post-stats mt-auto flex items-center gap-2 pt-1">
            <div className="inline-flex h-[32px] items-center gap-[6px] whitespace-nowrap rounded-pill border border-solid border-line bg-surface px-[12px] text-[13px] font-medium text-body">
              <i className="bi bi-heart-fill text-[12.5px] text-like"></i>
              <span>{post?.likes?.length || 0}</span>
            </div>
            <button
              type="button"
              className="inline-flex h-[32px] cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-pill border border-solid border-line bg-surface px-[12px] text-[13px] font-medium text-body hover:text-accent"
              onClick={() => openPost(post?._id)}
              title="Read this post and its comments"
            >
              <i className="bi bi-chat-left-fill text-[12.5px] text-muted"></i>
              <span>{post?.commentCount ?? post?.comments?.length ?? 0}</span>
            </button>
            <span className="ml-auto">
              <BookmarkButton postId={post?._id} />
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default PostItem;
