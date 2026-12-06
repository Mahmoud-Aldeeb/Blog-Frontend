import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span>Blog &copy; 2026</span>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/posts">Posts</Link>
          <Link to="/posts/create-post">Write</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
