import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
// import AddCategoryForm from "./AddCategoryForm";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategory } from "../../redux/apiCalls/categoryApiCall";
import { getUsersCount } from "../../redux/apiCalls/profileApiCall";
import { fetchPosts, getPostsCount } from "../../redux/apiCalls/postApiCall";
import { formatDistanceToNow } from "date-fns";
import { fetchAllComments } from "../../redux/apiCalls/commentApiCall";
import type { AppDispatch, RootState } from "../../types";

interface ActivityEvent {
  key: string;
  at: Date;
  icon: string;
  who: string;
  what: string;
  href: string;
}

const AdminMain = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { categories } = useSelector((state: RootState) => state.category);
  const { usersCount } = useSelector((state: RootState) => state.profile);
  const { postsCount, posts } = useSelector((state: RootState) => state.post);
  const { comments } = useSelector((state: RootState) => state.comment);

  useEffect(() => {
    dispatch(fetchCategory());
    dispatch(getUsersCount());
    dispatch(getPostsCount());
    dispatch(fetchPosts(1));
    dispatch(fetchAllComments());
  }, [dispatch]);

  const categoriesCount = categories?.length || 0;

  // Real recent events, newest first: the newest posts and the newest replies.
  const recentActivity = useMemo(() => {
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

  return (
    <div className="admin-main">
      <div className="main-header">
        <div className="header-content">
          <h1 className="main-title">Dashboard</h1>
          <p className="main-subtitle">
            Everything on the blog, at a glance.
          </p>
        </div>
        <div className="header-actions">
          <div className="date-info">
            <i className="bi bi-calendar3"></i>
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
          <button className="refresh-btn">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {/* كارت المستخدمين */}
        <div className="stat-card card-blue">
          <div className="card-header">
            <div className="card-icon">
              <i className="bi bi-people-fill"></i>
            </div>
          </div>
          <div className="card-content">
            <h3 className="card-count">{usersCount}</h3>
            <p className="card-title">Total Users</p>
          </div>
          <div className="card-footer">
            <Link to="/admin-dashboard/users-table" className="card-link">
              View Details
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
          <div className="card-decoration">
            <div className="decoration-circle circle-1"></div>
            <div className="decoration-circle circle-2"></div>
          </div>
        </div>

        {/* كارت المقالات */}
        <div className="stat-card card-green">
          <div className="card-header">
            <div className="card-icon">
              <i className="bi bi-journal-text"></i>
            </div>
          </div>
          <div className="card-content">
            <h3 className="card-count">{postsCount}</h3>
            <p className="card-title">Total Posts</p>
          </div>
          <div className="card-footer">
            <Link to="/admin-dashboard/posts-table" className="card-link">
              View Details
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
          <div className="card-decoration">
            <div className="decoration-circle circle-1"></div>
            <div className="decoration-circle circle-2"></div>
          </div>
        </div>

        {/* كارت الفئات */}
        <div className="stat-card card-purple">
          <div className="card-header">
            <div className="card-icon">
              <i className="bi bi-tags-fill"></i>
            </div>
          </div>
          <div className="card-content">
            <h3 className="card-count">{categoriesCount.toLocaleString()}</h3>
            <p className="card-title">Categories</p>
          </div>
          <div className="card-footer">
            <Link to="/admin-dashboard/categories-table" className="card-link">
              View Details
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
          <div className="card-decoration">
            <div className="decoration-circle circle-1"></div>
            <div className="decoration-circle circle-2"></div>
          </div>
        </div>

        {/* كارت التعليقات */}
        <div className="stat-card card-orange">
          <div className="card-header">
            <div className="card-icon">
              <i className="bi bi-chat-left-text-fill"></i>
            </div>
          </div>
          <div className="card-content">
            <h3 className="card-count">{comments.length}</h3>
            <p className="card-title">Comments</p>
          </div>
          <div className="card-footer">
            <Link to="/admin-dashboard/comments-table" className="card-link">
              View Details
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
          <div className="card-decoration">
            <div className="decoration-circle circle-1"></div>
            <div className="decoration-circle circle-2"></div>
          </div>
        </div>

        {/* كارت المشاهدات */}
        {/* <div className="stat-card card-red">
          <div className="card-header">
            <div className="card-icon">
              <i className="bi bi-eye-fill"></i>
            </div>
          </div>
          <div className="card-content">
            <h3 className="card-count">{viewsStats.count.toLocaleString()}</h3>
            <p className="card-title">Total Views</p>
          </div>
          <div className="card-footer">
            <Link to="/admin-dashboard/analytics" className="card-link">
              View Details
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
          <div className="card-decoration">
            <div className="decoration-circle circle-1"></div>
            <div className="decoration-circle circle-2"></div>
          </div>
        </div> */}
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="dashboard-sections">
        {/* Recent Activity */}
        <div className="section-card">
          <div className="section-header">
            <h3>
              <i className="bi bi-clock-history"></i>
              Recent Activity
            </h3>
            <Link to="/admin-dashboard/posts-table" className="view-all">
              All posts
            </Link>
          </div>
          <div className="activity-list">
            {recentActivity.length === 0 ? (
              <p className="activity-empty">Nothing has happened yet.</p>
            ) : (
              recentActivity.map((event) => (
                <Link key={event.key} to={event.href} className="activity-item">
                  <div className="activity-icon">
                    <i className={`bi bi-${event.icon}`}></i>
                  </div>
                  <div className="activity-content">
                    <p>
                      <strong>{event.who}</strong> {event.what}
                    </p>
                    <span className="activity-time">{event.when}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="section-card">
          <div className="section-header">
            <h3>
              <i className="bi bi-lightning-fill"></i>
              Quick Actions
            </h3>
          </div>
          <div className="quick-actions">
            <Link to="/posts/create-post" className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              <i className="bi bi-plus-circle"></i>
              <span>Write a post</span>
            </Link>
            <Link to="/admin-dashboard/categories-table" className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              <i className="bi bi-tag"></i>
              <span>New category</span>
            </Link>
            <Link to="/admin-dashboard/posts-table" className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              <i className="bi bi-journal-text"></i>
              <span>All posts</span>
            </Link>
            <Link to="/admin-dashboard/comments-table" className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              <i className="bi bi-chat-left-text"></i>
              <span>All comments</span>
            </Link>
            <Link to="/admin-dashboard/users-table" className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              <i className="bi bi-people"></i>
              <span>All users</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminMain;
