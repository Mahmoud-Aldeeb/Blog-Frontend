import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPosts } from "../../redux/apiCalls/postApiCall";

import Hero from "./Hero";
import Stats from "./Stats";
import Cta from "./Cta";
import ComposerBox from "../../components/composer/ComposerBox";
import PostList from "../../components/posts/PostList";
import ErrorBoundary from "../../components/ui/ErrorBoundary";
import "./home.css";
import type { AppDispatch, RootState } from "../../types";

const Home = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { posts } = useSelector((state: RootState) => state.post);

  useEffect(() => {
    dispatch(fetchPosts(1));
  }, [dispatch]);

  return (
    <>
      {/* SEO Meta Tags */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "StoryHub",
          description:
            "Join thousands of writers and readers in our vibrant community. Create, discover, and engage with amazing content every day.",
          url: window.location.origin,
          potentialAction: {
            "@type": "SearchAction",
            target: `${window.location.origin}/posts?search={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        })}
      </script>

      <div className="page-wrapper pb-2">
        <ErrorBoundary>
          {/* Hero Section */}
          <Hero featured={posts?.[0]} />

          {/* Stats Section */}
          <Stats />

          {/* Posts List */}
          <div className="mx-auto w-full max-w-wide px-6 max-[820px]:px-4">
            <div className="mb-6"><ComposerBox /></div>
            <div className="mb-[22px]">
              <h2 className="block text-[26px] font-bold tracking-[-0.02em] text-ink">
                Latest
              </h2>
              <p className="mt-[6px] text-[15px] text-muted">
                The newest posts from the writers here
              </p>
            </div>
            <PostList posts={posts} />
          </div>

          {/* CTA Section */}
          <Cta />
        </ErrorBoundary>
      </div>
    </>
  );
};

export default Home;
