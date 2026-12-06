import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../../redux/apiCalls/authApiCall";

const initialsOf = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

const HeaderRight = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  return (
    <div className="header-right">
      {user ? (
        <>
          <Link to="/posts/create-post" className="register-btn write-pill">
            <i className="bi bi-pencil"></i>
            <span className="btn-text">Write</span>
          </Link>
          <div className="user-dropdown">
            <div className="user-info-wrapper">
              <div className="username-container">
                <span className="username-text">{user.username}</span>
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
                  <span className="avatar-initials">
                    {initialsOf(user.username)}
                  </span>
                )}
              </div>
            </div>
            <div className="dropdown-menu">
              <Link to={`/profile/${user?._id}`} className="dropdown-item">
                <i className="bi bi-person"></i> Profile
              </Link>
              {user?.isAdmin ? (
                <Link to="/admin-dashboard" className="dropdown-item">
                  <i className="bi bi-shield-check"></i> Dashboard
                </Link>
              ) : null}
              <div
                onClick={() => dispatch(logoutUser())}
                className="dropdown-item"
              >
                <i className="bi bi-box-arrow-right"></i> Logout
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="auth-buttons">
          <Link to="/login" className="login-btn">
            <span className="btn-text">Log in</span>
          </Link>
          <Link to="/register" className="register-btn">
            <span className="btn-text">Get started</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default HeaderRight;
