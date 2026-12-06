import { initialsOf } from "../../lib/formatDate";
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
            <table className="admin-table w-full min-w-[760px] border-collapse">
              <thead>
                <tr>
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Count</th>
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">User</th>
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Created</th>
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Email</th>
                  {/* <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Status</th> */}
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Actions</th>
                </tr>
              </thead>
              <tbody className="[&>tr:last-child>td]:border-b-0 [&>tr:hover]:bg-[#fcfaf6]">
                {filteredUsers.map((user, index) => (
                  <tr key={user?._id}>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">{index + 1}</td>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <div className="flex min-w-0 items-center gap-[10px]">
                        {user?.profilePhoto?.url ? (
                          <img
                            src={user.profilePhoto.url}
                            alt={user?.username}
                            className="user-avatar"
                          />
                        ) : (
                          <span className="user-avatar">
                            <span className="font-display text-[13px] font-bold tracking-normal text-accent">{initialsOf(user?.username)}</span>
                          </span>
                        )}
                        <div className="flex min-w-0 flex-col">
                          <div className="flex flex-col">
                            <span className="font-ui text-[14px] font-semibold tracking-normal text-ink">{user?.username}</span>
                            {/* <span className="user-id">ID: #{index + 1}</span> */}
                          </div>
                          <span className="text-[12.5px] text-muted">{user?.email}</span>
                          <div className="mt-px flex items-center gap-2 text-[12.5px] text-muted">
                            <span className="text-[13px] text-body">
                              <i className="bi bi-journal-text"></i>
                              {user?.postsCount ?? user?.posts?.length ?? 0} posts
                            </span>
                            <span className="text-[12.5px] text-muted">
                              <i className="bi bi-calendar"></i>
                              Joined {formatDate(user?.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <div className="flex min-w-0 items-center gap-[10px]">
                        <div className="flex min-w-0 flex-col">
                          {/* <i className="bi bi-clock"></i> */}
                          <span className="text-[12.5px] text-muted">
                            Created At:{" "}
                            {new Date(user?.createdAt ?? "").toDateString()}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <span className="inline-flex h-[26px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid border-transparent bg-chip px-[10px] text-[12px] font-medium text-body email-badge">{user?.email}</span>
                    </td>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <div className="flex items-center gap-[6px]">
                        <Link to={`/profile/${user?._id}`} className="inline-flex items-center justify-center gap-2 h-[30px] px-[11px] rounded-pill border border-solid border-line bg-surface text-[12.5px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
                          <i className="bi bi-eye"></i>
                          View
                        </Link>
                        <button
                          className="inline-flex items-center gap-[7px] h-[30px] px-[11px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[12.5px] font-semibold text-danger hover:bg-[#fbeae8]"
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
