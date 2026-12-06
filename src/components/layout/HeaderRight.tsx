import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../../redux/apiCalls/authApiCall";
import { initialsOf } from "../../lib/formatDate";
import NotificationBell from "../notifications/NotificationBell";
import type { AppDispatch, RootState } from "../../types";

const authButton =
  "inline-flex items-center gap-2 rounded-pill px-4 text-[14px] font-semibold transition-colors";

// On a phone the two auth links shrink to 34px; the Write pill keeps its size.
const authButtonCompact =
  "py-[9px] max-[820px]:h-[34px] max-[820px]:px-[14px] max-[820px]:py-0 max-[820px]:text-[13.5px]";

const dropdownItem =
  "flex items-center gap-[10px] rounded-[9px] px-3 py-[10px] text-[14px] text-body cursor-pointer hover:bg-chip hover:text-ink";

const HeaderRight = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  return (
    <div className="flex flex-none items-center gap-[10px] max-[820px]:gap-2">
      <Link to="/search" className="bell" aria-label="Search posts" title="Search">
        <i className="bi bi-search"></i>
      </Link>
      {user ? (
        <>
          <Link
            to="/posts/create-post"
            className={`${authButton} h-9 max-[820px]:hidden bg-accent px-4 py-0 text-[14px] text-white hover:bg-accent-ink max-[820px]:h-8 max-[820px]:gap-[6px] max-[820px]:px-3 max-[820px]:text-[13px]`}
          >
            <i className="bi bi-pencil"></i>
            <span className="btn-text">Write</span>
          </Link>
          <NotificationBell />
          <div className="group relative flex items-center">
            <div className="flex cursor-pointer items-center gap-[10px]">
              <div className="block max-[820px]:hidden">
                <span className="text-[14px] font-medium text-body">
                  {user.username}
                </span>
              </div>
              <div className="user-avatar">
                {user?.profilePhoto?.url ? (
                  <img
                    src={user.profilePhoto.url}
                    alt={user.username}
                    className="avatar-image"
                    loading="lazy"
                  />
                ) : (
                  <span className="font-display text-[13px] font-bold tracking-normal text-accent">
                    {initialsOf(user.username)}
                  </span>
                )}
              </div>
            </div>
            <div className="invisible absolute right-0 top-[calc(100%+10px)] min-w-[180px] -translate-y-1 rounded border border-line bg-surface p-[6px] opacity-0 shadow transition-[opacity,transform,visibility] duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              <Link to={`/profile/${user?._id}`} className={dropdownItem}>
                <i className="bi bi-person"></i> Profile
              </Link>
              <Link to="/bookmarks" className={dropdownItem}>
                <i className="bi bi-bookmark"></i> Saved
              </Link>
              {user?.isAdmin ? (
                <Link to="/admin-dashboard" className={dropdownItem}>
                  <i className="bi bi-shield-check"></i> Dashboard
                </Link>
              ) : null}
              <div onClick={() => dispatch(logoutUser())} className={dropdownItem}>
                <i className="bi bi-box-arrow-right"></i> Logout
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className={`${authButton} ${authButtonCompact} border border-line bg-surface text-ink hover:border-[#d9d1c4]`}
          >
            <span className="btn-text">Log in</span>
          </Link>
          <Link
            to="/register"
            className={`${authButton} ${authButtonCompact} bg-accent text-white hover:bg-accent-ink`}
          >
            <span className="btn-text">Get started</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default HeaderRight;
