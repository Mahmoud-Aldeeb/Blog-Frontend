import React from "react";
import { Link } from "react-router-dom";
import "./hero.css";
import type { Post } from "../../types";

interface HeroProps {
  featured?: Post;
}

const Hero = ({ featured }: HeroProps) => {
  const cover = featured?.image?.url;

  return (
    <section className="home-hero">
      <div className="hero-content">
        <div className="hero-text-container">
          <div className="hero-badge">
            <span>Notes from real projects</span>
          </div>

          <h1 className="hero-title">
            <span className="hero-title-line">Write down what</span>
            <span className="hero-title-line highlight">
              <span className="highlight-text">you actually built</span>
            </span>
          </h1>

          <p className="hero-description">
            React, Node, databases and the things that went wrong the first
            time. Short posts from people who shipped the thing.
          </p>

          <div className="hero-buttons">
            <Link to="/posts" className="hero-btn create-btn">
              <span className="btn-text">Start reading</span>
            </Link>

            <Link to="/posts/create-post" className="hero-btn explore-btn">
              <span className="btn-text">Write a post</span>
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          {featured ? (
            <Link
              to={`/posts/details/${featured._id}`}
              className="hero-featured"
            >
              <div className="hero-featured-cover">
                {cover ? <img src={cover} alt={featured.title} /> : null}
              </div>
              <div className="hero-featured-body">
                <div className="hero-featured-label">Latest post</div>
                <h2 className="hero-featured-title">{featured.title}</h2>
                <div className="hero-featured-meta">
                  <span>{featured?.user?.username}</span>
                  <span>&middot;</span>
                  <span>
                    {new Date(featured.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="hero-featured">
              <div className="hero-featured-cover" />
              <div className="hero-featured-body">
                <div className="hero-featured-label">Latest post</div>
                <div
                  className="skeleton-line"
                  style={{ width: "80%", height: 18 }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
