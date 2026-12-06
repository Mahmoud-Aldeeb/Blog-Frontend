import { useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import type { Comment, Post } from "../types";

export interface ActivityEvent {
  key: string;
  at: Date;
  icon: string;
  who: string;
  what: string;
  href: string;
}

/**
 * The dashboard's activity list: the newest posts and the newest replies,
 * newest first, with a "3 hours ago" label. Real events only, no sample rows.
 */
export const useRecentActivity = (posts: Post[] | undefined, comments: Comment[] | undefined) =>
  useMemo(() => {
    const events: ActivityEvent[] = [];

    (posts || []).forEach((post) => {
      if (!post?.createdAt) return;
      events.push({
        key: `post-${post._id}`,
        at: new Date(post.createdAt),
        icon: "journal-text",
        who: post?.user?.username || "Someone",
        what: "published a post",
        href: `/posts/details/${post._id}`,
      });
    });

    (comments || []).forEach((comment) => {
      if (!comment?.createdAt) return;
      events.push({
        key: `comment-${comment._id}`,
        at: new Date(comment.createdAt),
        icon: "chat-left",
        who: comment?.username || "Someone",
        what: "replied to a post",
        href: comment?.postId ? `/posts/details/${comment.postId}` : "/posts",
      });
    });

    return events
      .filter((event) => !Number.isNaN(event.at.getTime()))
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, 6)
      .map((event) => ({
        ...event,
        when: formatDistanceToNow(event.at, { addSuffix: true }),
      }));
  }, [posts, comments]);
