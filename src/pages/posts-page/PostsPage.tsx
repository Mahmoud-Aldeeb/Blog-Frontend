import { useState, useEffect } from "react";
import "./posts-page.css";
// import { posts } from "../../dummyData";
import PostList from "../../components/posts/PostList";
import Sidebar from "../../components/sidebar/Sidebar";
import Pagination from "../../components/pagination/Pagination";
import { useDispatch, useSelector } from "react-redux";
import { fetchPosts, getPostsCount } from "../../redux/apiCalls/postApiCall";
import { SkeletonFeed, ErrorState } from "../../components/ui/States";
import type { AppDispatch, RootState } from "../../types";

const POST_PER_PAGE = 6;
const PostsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const { postsCount, posts, error } = useSelector(
    (state: RootState) => state.post
  );
  const [loading, setLoading] = useState<boolean>(true);
  const pages = Math.ceil((postsCount ?? 0) / POST_PER_PAGE);

  useEffect(() => {
    setLoading(true);
    dispatch(fetchPosts(currentPage));
    window.scrollTo(0, 0);

    const timer = setTimeout(() => {
      setLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [currentPage, dispatch]);

  useEffect(() => {
    dispatch(getPostsCount());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="posts-page-wrapper page-wrapper">
        <div className="posts-page-header">
          <div className="header-content">
            <h1 className="page-title">All posts</h1>
            <p className="page-subtitle">
              Discover amazing content from our community of writers
            </p>
          </div>
        </div>
        <div className="posts-page-container">
          <div className="main-content">
            <SkeletonFeed count={4} />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="posts-page-wrapper page-wrapper">
        <div className="posts-page-header">
          <div className="header-content">
            <h1 className="page-title">All posts</h1>
            <p className="page-subtitle">
              Discover amazing content from our community of writers
            </p>
          </div>
        </div>
        <div className="posts-page-container">
          <div className="main-content">
            <ErrorState
              title="We couldn't load the posts"
              body="The server did not answer. Your connection looks fine, so it is on our side."
              note="Nothing was lost. Every post is still saved."
              onRetry={() => dispatch(fetchPosts(currentPage))}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="posts-page-wrapper page-wrapper">
      <div className="posts-page-header">
        <div className="header-content">
          <h1 className="page-title">All posts</h1>
          <p className="page-subtitle">
            Discover amazing content from our community of writers
          </p>
          <div className="inline-flex h-[30px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid border-transparent bg-chip px-[14px] text-[13px] font-medium text-body self-start mt-1">
            <i className="bi bi-journal-text"></i>
            <span>{postsCount} posts</span>
          </div>
        </div>

        <div className="header-decoration">
          <div className="decoration-dot dot-1"></div>
          <div className="decoration-dot dot-2"></div>
          <div className="decoration-line"></div>
        </div>
      </div>

      <section className="posts-page-container">
        <div className="main-content">
          <PostList posts={posts} />
        </div>

        <div className="sticky top-[92px] max-[1080px]:static max-[1080px]:order-2">
          <Sidebar />
        </div>
        <div>
          <Pagination
            pages={pages}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      </section>
    </div>
  );
};

export default PostsPage;
