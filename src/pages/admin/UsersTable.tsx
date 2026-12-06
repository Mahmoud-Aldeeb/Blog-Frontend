import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import swal from "sweetalert";
import AdminSidebar from "./AdminSidebar";
import "./admin-table.css";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteProfile,
  getAllUsersProfile,
  getUsersCount,
} from "../../redux/apiCalls/profileApiCall";
import type { AppDispatch, RootState } from "../../types";
import { formatDate } from "../../lib/formatDate";

const UsersTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { profiles, isProfileDeleted } = useSelector(
    (state: RootState) => state.profile
  );
  const { usersCount } = useSelector((state: RootState) => state.profile);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setLoading(true);
    dispatch(getAllUsersProfile());
    dispatch(getUsersCount());
    setLoading(false);
  }, [isProfileDeleted, dispatch]);

  const filteredUsers = profiles.filter(
    (user) =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const deleteUserHandler = (userId: string) => {
    swal({
      title: "Delete User?",
      text: "This action cannot be undone. The user account and all their content will be permanently removed.",
      icon: "warning",
      buttons: true as unknown as (string | boolean)[],
      dangerMode: true,
    }).then((willDelete) => {
      if (willDelete) {
        dispatch(deleteProfile(userId));
        //)
      }
    });
  };

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4 max-[820px]:flex-col max-[820px]:items-start">
          <div className="header-content">
            <h1 className="inline-flex items-center gap-2 text-[24px] tracking-[-0.03em]">
              <i className="bi bi-people"></i>
              Users Management
            </h1>
            <p className="mt-[3px] text-[14px] text-muted">Manage and monitor all users</p>
          </div>
        </div>

        {/* Filters and Stats */}
        <div className="mb-[14px] flex flex-wrap items-center gap-[10px]">
          <div className="relative flex items-center max-[820px]:w-full">
            <i className="bi bi-search pointer-events-none absolute left-[13px] text-[13px] text-muted"></i>
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-[40px] w-[280px] max-[820px]:w-full rounded-sm border border-solid border-line bg-surface py-3 pl-[36px] pr-[14px] text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
            />
          </div>
          <div className="mb-4 flex flex-wrap gap-[10px]">
            <div className="inline-flex h-8 items-center gap-[7px] rounded-pill border border-solid border-line bg-surface px-[13px] text-[13px] text-body">
              <i className="bi bi-people"></i>
              <span>Total: {usersCount}</span>
            </div>
            {/* <div className="inline-flex h-8 items-center gap-[7px] rounded-pill border border-solid border-line bg-surface px-[13px] text-[13px] text-body">
              <i className="bi bi-shield-exclamation"></i>
              <span>
                Admin: {users.filter((u) => u.role === "Admin").length}
              </span>
            </div> */}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-solid border-line bg-surface">
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-person-x"></i>
              <h3>No users found</h3>
              <p>Try adjusting your search</p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Count</th>
                  <th>User</th>
                  <th>Created</th>
                  <th>Email</th>
                  {/* <th>Status</th> */}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <tr key={user?._id}>
                    <td>{index + 1}</td>
                    <td>
                      <div className="user-cell">
                        <img
                          src={user?.profilePhoto?.url}
                          alt={user?.username}
                          className="user-avatar"
                        />
                        <div className="user-info">
                          <div className="user-main">
                            <span className="user-name">{user?.username}</span>
                            {/* <span className="user-id">ID: #{index + 1}</span> */}
                          </div>
                          <span className="user-email">{user?.email}</span>
                          <div className="user-meta">
                            <span className="user-posts">
                              <i className="bi bi-journal-text"></i>
                              {user?.postsCount ?? user?.posts?.length ?? 0} posts
                            </span>
                            <span className="user-joined">
                              <i className="bi bi-calendar"></i>
                              Joined {formatDate(user?.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="activity-cell">
                        <div className="activity-info">
                          {/* <i className="bi bi-clock"></i> */}
                          <span>
                            Created At:{" "}
                            {new Date(user?.createdAt ?? "").toDateString()}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="inline-flex h-[26px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid border-transparent bg-chip px-[10px] text-[12px] font-medium text-body email-badge">{user?.email}</span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/profile/${user?._id}`} className="inline-flex items-center justify-center gap-2 h-[30px] px-[11px] rounded-pill border border-solid border-line bg-surface text-[12.5px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
                          <i className="bi bi-eye"></i>
                          View
                        </Link>
                        <button
                          className="delete-btn"
                          onClick={() => deleteUserHandler(user?._id)}
                        >
                          <i className="bi bi-trash"></i>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default UsersTable;
