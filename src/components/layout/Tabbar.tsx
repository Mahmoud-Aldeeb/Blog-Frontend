import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../types";

// Phone-width navigation: everything reachable with a thumb.
const tabClass = (active: boolean) =>
  `flex flex-1 flex-col items-center gap-[3px] rounded-[10px] py-1 text-[11px] font-medium ${
    active ? "text-accent" : "text-muted"
  }`;

const Tabbar = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { pathname } = useLocation();

  const onPosts =
    pathname === "/" ||
    (pathname.startsWith("/posts") &&
      !pathname.includes("/create-post") &&
      !pathname.includes("/details"));
  const onFollowing = pathname.startsWith("/following");
  const onWrite = pathname.includes("/create-post");
  const onProfile = pathname.startsWith("/profile");

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[70] hidden border-t border-line bg-[rgba(255,255,255,0.97)] px-[6px] pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] backdrop-blur-[8px] max-[820px]:flex"
      aria-label="Main"
    >
      <Link to="/" className={tabClass(onPosts)}>
        <i className="bi bi-hash text-[19px] leading-none"></i>
        <span>Posts</span>
      </Link>
      <Link to="/following" className={tabClass(onFollowing)}>
        <i className="bi bi-people text-[19px] leading-none"></i>
        <span>Following</span>
      </Link>
      <Link
        to={user ? "/posts/create-post" : "/login"}
        className={tabClass(onWrite)}
      >
        <i className="bi bi-pencil text-[19px] leading-none"></i>
        <span>Write</span>
      </Link>
      <Link
        to={user ? `/profile/${user?._id}` : "/login"}
        className={tabClass(onProfile)}
      >
        <i className="bi bi-person text-[19px] leading-none"></i>
        <span>Profile</span>
      </Link>
    </nav>
  );
};

export default Tabbar;
