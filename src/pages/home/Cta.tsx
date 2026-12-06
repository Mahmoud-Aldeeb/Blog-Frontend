import React from "react";
import { Link } from "react-router-dom";
import "./cta.css";
import "./buttons.css";

const Cta = () => {
  return (
    <section className="cta-section" aria-label="Call to action">
      <div className="container">
        <div className="cta-content">
          <div className="cta-text">
            <h2 className="cta-title">Got something you just fixed?</h2>
            <p className="cta-description">
              Write it down while it is fresh. A short post saves the next
              person the same afternoon.
            </p>
          </div>
          <div className="cta-buttons">
            <Link
              to="/register"
              className="btn btn-primary cta-btn"
              aria-label="Create an account"
            >
              <span className="btn-text">Create an account</span>
            </Link>
            <Link
              to="/posts"
              className="btn btn-secondary cta-btn"
              aria-label="Read the posts"
            >
              <span className="btn-text">Read the posts</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Cta;
