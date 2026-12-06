import "./PostList.css";
import PostItem from "./PostItem";

const PostList = ({ posts, emptyTitle, emptyBody }) => {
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
    <div className="post-list-container">
      <div className="post-list-grid">
        {posts.map((post, index) => (
          <PostItem key={post?._id || index} post={post} />
        ))}
      </div>
    </div>
  );
};

export default PostList;
