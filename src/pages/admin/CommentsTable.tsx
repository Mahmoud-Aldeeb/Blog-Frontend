import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import AdminSidebar from "./AdminSidebar";
import "./admin-table.css";
import { EmptyBlock, PageHead, SortHead, Toolbar, useTableState } from "./adminKit";
import { initialsOf } from "../../lib/formatDate";
import { apiErrorMessage } from "../../lib/apiError";
import { commentAuthor } from "../../lib/commentAuthor";
import { useConfirmDelete } from "../../hooks/useConfirmDelete";
import { deleteComment, fetchAllComments } from "../../redux/apiCalls/commentApiCall";
import { updateComment } from "../../services/comments";
import type { AppDispatch, Comment, RootState } from "../../types";

const when = (value?: string) =>
  value
    ? new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "-";

const CommentsTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const confirmDelete = useConfirmDelete();
  const { comments } = useSelector((state: RootState) => state.comment);
  const token = useSelector((state: RootState) => state.auth.user?.token);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      await Promise.resolve(dispatch(fetchAllComments()));
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [dispatch]);

  const table = useTableState<Comment>(comments, {
    matches: (comment, needle) =>
      commentAuthor(comment).name.toLowerCase().includes(needle) ||
      (comment.text ?? "").toLowerCase().includes(needle),
    sorters: {
      author: (comment) => commentAuthor(comment).name,
      text: (comment) => comment.text ?? "",
      date: (comment) => new Date(comment.createdAt).getTime(),
    },
    initialSort: "date",
    initialDir: "desc",
  });

  const save = async (comment: Comment) => {
    if (!editing || !token) return;
    const text = editing.text.trim();
    if (text.length < 1) {
      toast.error("A comment cannot be empty.");
      return;
    }
    setSaving(true);
    try {
      await updateComment(comment._id || (comment.id as string), { text }, token);
      setEditing(null);
      toast.success("Comment updated");
      await Promise.resolve(dispatch(fetchAllComments()));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = (comment: Comment) =>
    confirmDelete({
      title: "Delete Comment?",
      text: "This action cannot be undone. The comment will be permanently removed.",
      onConfirm: () => dispatch(deleteComment(comment._id || (comment.id as string))),
    });

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        <PageHead title="Comments" subtitle={`${comments.length} comments in all. Read, sort, edit the words or remove one.`} />

        <Toolbar state={table} placeholder="Search comment or writer" unit="comments" />

        <div className="overflow-hidden rounded-lg border border-solid border-line bg-surface">
          {loading ? (
            <EmptyBlock icon="bi bi-hourglass-split" title="Loading comments" text="One moment." />
          ) : table.rows.length === 0 ? (
            <EmptyBlock
              icon="bi bi-chat-left"
              title="No comments found"
              text={table.query ? "Nothing matches that search." : "Nobody has commented yet."}
            />
          ) : (
            <table className="admin-dash">
              <thead>
                <tr>
                  <SortHead label="Comment" sortKey="text" state={table} />
                  <SortHead label="Writer" sortKey="author" state={table} />
                  <SortHead label="Written" sortKey="date" state={table} />
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((comment) => {
                  const id = comment._id || (comment.id as string);
                  const author = commentAuthor(comment);
                  const isEditing = editing?.id === id;
                  return (
                    <tr key={id}>
                      <td className="cell-main" data-label="Comment">
                        {isEditing ? (
                          <textarea
                            className="field"
                            value={editing.text}
                            aria-label="Comment text"
                            onChange={(event) => setEditing({ ...editing, text: event.target.value })}
                          />
                        ) : (
                          <div className="cell-title">
                            <strong style={{ fontWeight: 400 }}>{comment.text}</strong>
                            <span>
                              {comment.parentId ? "reply" : "comment"}
                              {comment.likes?.length ? ` · ${comment.likes.length} likes` : ""}
                            </span>
                          </div>
                        )}
                      </td>
                      <td data-label="Writer">
                        <div className="cell-person">
                          {author.photoUrl ? (
                            <img src={author.photoUrl} alt={author.name} />
                          ) : (
                            <span className="avatar-letter">{initialsOf(author.name)}</span>
                          )}
                          <span className="cell-title">
                            <strong>{author.name}</strong>
                          </span>
                        </div>
                      </td>
                      <td data-label="Written">
                        <span className="cell-note">{when(comment.createdAt)}</span>
                      </td>
                      <td className="cell-actions" data-label="Actions">
                        <div className="row-actions">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="btn-mini is-save"
                                onClick={() => save(comment)}
                                disabled={saving}
                              >
                                <i className="bi bi-check2"></i>
                                {saving ? "Saving" : "Save"}
                              </button>
                              <button type="button" className="btn-mini" onClick={() => setEditing(null)}>
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn-mini"
                                onClick={() => setEditing({ id, text: comment.text })}
                              >
                                <i className="bi bi-pencil"></i>
                                Edit
                              </button>
                              <button type="button" className="btn-mini is-danger" onClick={() => remove(comment)}>
                                <i className="bi bi-trash"></i>
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentsTable;
