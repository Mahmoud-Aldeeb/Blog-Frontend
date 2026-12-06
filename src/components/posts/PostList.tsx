import "./PostList.css";
import PostItem from "./PostItem";
import type { Post } from "../../types";

interface PostListProps {
  posts?: Post[] | null;
  emptyTitle?: string;
  emptyBody?: string;
  /** One post per row instead of the two-column grid. */
  oneColumn?: boolean;
}

const PostList = ({ posts, emptyTitle, emptyBody, oneColumn }: PostListProps) => {
  if (!posts || posts.length === 0) {
    return (
      <div className="empty-posts">
        <div className="empty-icon">
          <i className="bi bi-journal-x"></i>
        </div>
        <h3>{emptyTitle || "Nothing here yet"}</h3>
        <p>{emptyBody || "No posts have been published yet."}</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className={oneColumn ? "grid grid-cols-1 gap-7" : "grid grid-cols-2 gap-7 max-[1080px]:grid-cols-1"}>
        {posts.map((post, index) => (
          <PostItem key={post?._id || index} post={post} />
        ))}
      </div>
    </div>
  );
};

export default PostList;
