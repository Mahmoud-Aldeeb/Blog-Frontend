import { initialsOf } from "../../lib/formatDate";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import swal from "sweetalert";
import AdminSidebar from "./AdminSidebar";
import "./admin-table.css";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteComment,
  fetchAllComments,
} from "../../redux/apiCalls/commentApiCall";
import type { AppDispatch, RootState } from "../../types";
import { commentAuthor } from "../../lib/commentAuthor";

const CommentsTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { comments } = useSelector((state: RootState) => state.comment);
  // const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  // const [selectedComments, setSelectedComments] = useState([]);

  useEffect(() => {
    setLoading(true);
    dispatch(fetchAllComments());
    setLoading(false);
  }, [dispatch]);

  const filteredComments = comments.filter(
    (comment) =>
      commentAuthor(comment)
        .name.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      comment?.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // const toggleSelectComment = (id) => {
  //   setSelectedComments((prev) =>
  //     prev.includes(id)
  //       ? prev.filter((commentId) => commentId !== id)
  //       : [...prev, id]
  //   );
  // };

  const deleteCommentHandler = (commentId: string) => {
    swal({
      title: "Delete Comment?",
      text: "This action cannot be undone. The comment will be permanently removed.",
      icon: "warning",
      buttons: true as unknown as (string | boolean)[],
      dangerMode: true,
    }).then((willDelete) => {
      if (willDelete) {
        dispatch(deleteComment(commentId));
      }
    });
  };

  // const toggleCommentStatus = (id, currentStatus) => {
  //   // setComments(
  //   //   comments.map((comment) =>
  //   //     comment.id === id
  //   //       ? {
  //   //           ...comment,
  //   //           status: currentStatus === "active" ? "flagged" : "active",
  //   //         }
  //   //       : comment
  //   //   )
  //   // );
  //   toast.info(
  //     `Comment ${currentStatus === "active" ? "flagged" : "activated"}`
  //   );
  // };

  // const deleteSelectedComments = () => {
  //   if (selectedComments.length === 0) {
  //     toast.warning("Please select comments to delete");
  //     return;
  //   }

  //   swal({
  //     title: "Delete Multiple Comments?",
  //     text: `You are about to delete ${selectedComments.length} comments. This action cannot be undone!`,
  //     icon: "warning",
  //     buttons: true,
  //     dangerMode: true,
  //   }).then((willDelete) => {
  //     if (willDelete) {
  //       // setComments(
  //       //   comments.filter((comment) => !selectedComments.includes(comment.id))
  //       // );
  //       setSelectedComments([]);
  //       toast.success(`${selectedComments.length} comments deleted!`);
  //     }
  //   });
  // };

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4 max-[820px]:flex-col max-[820px]:items-start">
          <div className="header-content">
            <h1 className="inline-flex items-center gap-2 text-[24px] tracking-[-0.03em]">
              <i className="bi bi-chat-left-text"></i>
              Comments Management
            </h1>
            <p className="mt-[3px] text-[14px] text-muted">Manage and moderate user comments</p>
          </div>
          {/* <div className="header-actions">
            {comments.length > 0 && (
              <button
                className="inline-flex items-center gap-[7px] h-[30px] px-[11px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[12.5px] font-semibold text-danger hover:bg-[#fbeae8]"
                onClick={deleteSelectedComments}
              >
                <i className="bi bi-trash"></i>
                Delete Selected ({selectedComments.length})
              </button>
            )}
          </div> */}
        </div>

        {/* Filters and Stats */}
        <div className="mb-[14px] flex flex-wrap items-center gap-[10px]">
          <div className="relative flex items-center max-[820px]:w-full">
            <i className="bi bi-search pointer-events-none absolute left-[13px] text-[13px] text-muted"></i>
            <input
              type="text"
              placeholder="Search comments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-[40px] w-[280px] max-[820px]:w-full rounded-sm border border-solid border-line bg-surface py-3 pl-[36px] pr-[14px] text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
            />
          </div>
          <div className="flex flex-wrap gap-[6px]">
            <button className="inline-flex items-center justify-center gap-2 h-[34px] px-[14px] rounded-pill border border-solid border-accent bg-accent text-[13px] font-medium text-white">
              All ({comments.length})
            </button>
            <button className="inline-flex items-center justify-center gap-2 h-[34px] px-[14px] rounded-pill border border-solid border-line bg-surface text-[13px] font-medium text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              Active ({comments.filter((c) => c.status === "active").length})
            </button>
            <button className="inline-flex items-center justify-center gap-2 h-[34px] px-[14px] rounded-pill border border-solid border-line bg-surface text-[13px] font-medium text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              Flagged ({comments.filter((c) => c.status === "flagged").length})
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-solid border-line bg-surface">
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading comments...</p>
            </div>
          ) : filteredComments.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-chat-left"></i>
              <h3>No comments found</h3>
              <p>Try adjusting your search</p>
            </div>
          ) : (
            <table className="admin-table w-full min-w-[760px] border-collapse">
              <thead>
                <tr>
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">count</th>
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">User</th>
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Comment</th>
                  {/* <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Post</th> */}
                  {/* <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Status</th> */}
                  <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Actions</th>
                </tr>
              </thead>
              <tbody className="[&>tr:last-child>td]:border-b-0 [&>tr:hover]:bg-[#fcfaf6]">
                {filteredComments.map((comment, index) => (
                  <tr key={comment._id || comment.id}>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">{index + 1}</td>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <div className="flex min-w-0 items-center gap-[10px]">
                        {commentAuthor(comment).photoUrl ? (
                          <img
                            src={commentAuthor(comment).photoUrl}
                            alt={commentAuthor(comment).name}
                            className="user-avatar"
                          />
                        ) : (
                          <span className="user-avatar">
                            <span className="font-display text-[13px] font-bold tracking-normal text-accent">{initialsOf(commentAuthor(comment).name)}</span>
                          </span>
                        )}
                        <div className="flex min-w-0 flex-col">
                          <span className="font-ui text-[14px] font-semibold tracking-normal text-ink">
                            {commentAuthor(comment).name}
                          </span>
                          {/* <span className="user-role">
                            {comment?.user?.role}
                          </span> */}
                        </div>
                      </div>
                    </td>
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body max-[820px]:min-w-0 max-[820px]:basis-full">
                      <div className="flex min-w-0 items-center gap-[10px] max-[820px]:w-full max-[820px]:flex-col max-[820px]:items-start max-[820px]:gap-1 [overflow-wrap:anywhere]">
                        <p className="mt-0 max-w-[420px] pl-0 max-[820px]:max-w-full">{comment?.text}</p>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-muted">
                          <span className="inline-flex items-center gap-[5px]">
                            <i className="bi bi-heart-fill"></i>
                            {comment?.likes}
                          </span>
                          <span className="comment-time">
                            <i className="bi bi-clock"></i>
                            {comment?.createdAt}
                          </span>
                        </div>
                      </div>
                    </td>
                    {/* <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <div className="flex min-w-0 items-center gap-[10px]">
                        <i className="bi bi-journal-text"></i>
                        <span className="font-ui text-[14px] font-semibold tracking-normal text-ink">{comment?.post}</span>
                      </div>
                    </td> */}
                    {/* <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <span className={`status-badge ${comment?.status}`}>
                        <i
                          className={`bi bi-${
                            comment.status === "active"
                              ? "check-circle"
                              : "flag"
                          }`}
                        ></i>
                        {comment?.status === "active" ? "Active" : "Flagged"}
                      </span>
                    </td> */}
                    <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                      <div className="flex items-center gap-[6px]">
                        {/* <button
                          className={`status-btn ${
                            comment?.status === "active"
                              ? "flag-btn"
                              : "activate-btn"
                          }`}
                          onClick={() =>
                            toggleCommentStatus(comment.id, comment.status)
                          }
                        >
                          <i
                            className={`bi bi-${
                              comment?.status === "active"
                                ? "flag"
                                : "check-circle"
                            }`}
                          ></i>
                          {comment?.status === "active" ? "Flag" : "Activate"}
                        </button> */}
                        <button
                          className="view-btn"
                          onClick={() =>
                            toast.info("View comment feature coming soon!")
                          }
                        >
                          <i className="bi bi-eye"></i>
                          View
                        </button>
                        <button
                          className="inline-flex items-center gap-[7px] h-[30px] px-[11px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[12.5px] font-semibold text-danger hover:bg-[#fbeae8]"
                          onClick={() => deleteCommentHandler(comment?._id)}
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

          {/* Pagination */}
          {/* {filteredComments.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-solid border-line px-4 py-3 text-[13px] text-muted">
              <div className="text-[13px] text-muted">
                Showing 1-{filteredComments.length} of {comments.length}{" "}
                comments
              </div>
              <div className="pagination-controls">
                <button className="pagination-btn" disabled>
                  <i className="bi bi-chevron-left"></i>
                </button>
                <button className="pagination-btn active">1</button>
                <button className="pagination-btn">2</button>
                <button className="pagination-btn">
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default CommentsTable;
