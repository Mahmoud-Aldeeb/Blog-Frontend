import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../types";

// Phone-width navigation: everything reachable with a thumb.
const Tabbar = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { pathname } = useLocation();

  const onPosts =
    pathname.startsWith("/posts") &&
    !pathname.includes("/create-post") &&
    !pathname.includes("/details");
  const onWrite = pathname.includes("/create-post");
  const onProfile = pathname.startsWith("/profile");

  return (
    <nav className="tabbar" aria-label="Main">
      <Link to="/" className={pathname === "/" ? "active" : ""}>
        <i className="bi bi-house-door"></i>
        <span>Home</span>
      </Link>
      <Link to="/posts" className={onPosts ? "active" : ""}>
        <i className="bi bi-hash"></i>
        <span>Posts</span>
      </Link>
      <Link
        to={user ? "/posts/create-post" : "/login"}
        className={onWrite ? "active" : ""}
      >
        <i className="bi bi-pencil"></i>
        <span>Write</span>
      </Link>
      <Link
        to={user ? `/profile/${user?._id}` : "/login"}
        className={onProfile ? "active" : ""}
      >
        <i className="bi bi-person"></i>
        <span>Profile</span>
      </Link>
    </nav>
  );
};

export default Tabbar;
