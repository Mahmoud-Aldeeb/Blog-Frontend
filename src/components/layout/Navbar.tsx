import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../../redux/apiCalls/authApiCall";
import type { AppDispatch, RootState } from "../../types";

interface NavbarProps {
  toggle: boolean;
  setToggle: (value: boolean) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (value: boolean) => void;
}

const navLink =
  "inline-flex items-center rounded-pill px-[14px] py-2 text-[15px] font-medium text-muted transition-colors hover:bg-chip hover:text-ink max-[820px]:rounded-sm max-[820px]:p-3 max-[820px]:text-[16px]";

const navIcon =
  "hidden max-[820px]:inline-flex max-[820px]:w-5 max-[820px]:justify-center max-[820px]:text-[15px] max-[820px]:text-muted";

const Navbar = ({ toggle, setToggle }: NavbarProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  return (
    <nav
      className={`min-w-0 flex-1 max-[820px]:fixed max-[820px]:inset-x-0 max-[820px]:top-14 max-[820px]:z-[65] max-[820px]:max-h-[calc(100vh-56px)] max-[820px]:overflow-y-auto max-[820px]:border-b max-[820px]:border-line max-[820px]:bg-paper max-[820px]:px-4 max-[820px]:pb-5 max-[820px]:pt-3 ${
        toggle ? "max-[820px]:block" : "max-[820px]:hidden"
      }`}
    >
      <ul className="flex items-center gap-[6px] max-[820px]:flex-col max-[820px]:items-stretch max-[820px]:gap-[2px]">
        <Link
          to="/"
          className={navLink}
          onClick={() => setToggle(false)}
        >
          <div className="inline-flex items-center gap-2">
            <span className={navIcon}>
              <i className="bi bi-house-door-fill"></i>
            </span>
            <span className="inline">Home</span>
          </div>
        </Link>

        <Link
          to="/posts"
          className={navLink}
          onClick={() => setToggle(false)}
        >
          <div className="inline-flex items-center gap-2">
            <span className={navIcon}>
              <i className="bi bi-stickies-fill"></i>
            </span>
            <span className="inline">Posts</span>
          </div>
        </Link>

        <Link
          to="/following"
          className={navLink}
          onClick={() => setToggle(false)}
        >
          <div className="inline-flex items-center gap-2">
            <span className={navIcon}>
              <i className="bi bi-people-fill"></i>
            </span>
            <span className="inline">Following</span>
          </div>
        </Link>

        {user && (
          <Link
            to="/posts/create-post"
            className={navLink}
            onClick={() => setToggle(false)}
          >
            <div className="inline-flex items-center gap-2">
              <span className={navIcon}>
                <i className="bi bi-plus-circle-fill"></i>
              </span>
              <span className="inline">Create</span>
            </div>
          </Link>
        )}
        {user?.isAdmin && (
          <Link
            to="/admin-dashboard"
            className={navLink}
            onClick={() => setToggle(false)}
          >
            <div className="inline-flex items-center gap-2">
              <span className={navIcon}>
                <i className="bi bi-shield-fill-check"></i>
              </span>
              <span className="inline">Dashboard</span>
            </div>
          </Link>
        )}

        <li className="hidden max-[820px]:mt-[10px] max-[820px]:block max-[820px]:border-t max-[820px]:border-line max-[820px]:pt-[10px]">
          {user ? (
            <>
              <div className="flex items-center gap-[10px] px-3 pb-3 pt-2">
                <div className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-pill bg-accent-soft text-[15px] text-accent">
                  <i className="bi bi-person-circle"></i>
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="text-[14px] font-semibold text-ink">
                    {user.username}
                  </span>
                  <span className="overflow-hidden text-ellipsis text-[12px] text-muted">
                    {user.email}
                  </span>
                </div>
              </div>
              <Link
                to={`/profile/${user?._id}`}
                className={navLink}
                onClick={() => setToggle(false)}
              >
                <div className="inline-flex items-center gap-2">
                  <span className={navIcon}>
                    <i className="bi bi-person-circle"></i>
                  </span>
                  <span className="inline">Profile</span>
                </div>
              </Link>
              <button
                className={navLink}
                onClick={() => dispatch(logoutUser())}
              >
                <div className="inline-flex items-center gap-2">
                  <span className={navIcon}>
                    <i className="bi bi-box-arrow-right"></i>
                  </span>
                  <span className="inline">Logout</span>
                </div>
              </button>
            </>
          ) : (
            <>
              <div className="px-3 pb-[10px] pt-1 text-[13.5px] text-muted">
                <p>Join our community to create and share posts!</p>
              </div>
              <Link
                to="/login"
                className={navLink}
                onClick={() => setToggle(false)}
              >
                <div className="inline-flex items-center gap-2">
                  <span className={navIcon}>
                    <i className="bi bi-box-arrow-in-right"></i>
                  </span>
                  <span className="inline">Login</span>
                </div>
              </Link>
              <Link
                to="/register"
                className={navLink}
                onClick={() => setToggle(false)}
              >
                <div className="inline-flex items-center gap-2">
                  <span className={navIcon}>
                    <i className="bi bi-person-plus"></i>
                  </span>
                  <span className="inline">Register</span>
                </div>
              </Link>
            </>
          )}
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
