import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import AdminSidebar from "./AdminSidebar";
import "./admin-table.css";
import { EmptyBlock, PageHead, SortHead, Toolbar, useTableState } from "./adminKit";
import { initialsOf } from "../../lib/formatDate";
import { apiErrorMessage } from "../../lib/apiError";
import { useConfirmDelete } from "../../hooks/useConfirmDelete";
import {
  deletePost,
  getAllPosts,
  getPostsCount,
} from "../../redux/apiCalls/postApiCall";
import { updatePost } from "../../services/posts";
import { fetchCategories } from "../../services/categories";
import type { AppDispatch, Post, RootState } from "../../types";

const day = (value?: string) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";

const PostsTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const confirmDelete = useConfirmDelete();
  const { posts, postsCount } = useSelector((state: RootState) => state.post);
  const token = useSelector((state: RootState) => state.auth.user?.token);

  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);
  const [editing, setEditing] = useState<{ id: string; title: string; category: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      await Promise.resolve(dispatch(getAllPosts()));
      await Promise.resolve(dispatch(getPostsCount()));
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [dispatch]);

  useEffect(() => {
    fetchCategories()
      .then((rows) => setCategories(rows.map((row) => row.title)))
      .catch(() => setCategories([]));
  }, []);

  const table = useTableState<Post>(posts, {
    matches: (post, needle) =>
      post.title.toLowerCase().includes(needle) ||
      post.user?.username?.toLowerCase().includes(needle) ||
      post.category?.toLowerCase().includes(needle),
    sorters: {
      title: (post) => post.title,
      author: (post) => post.user?.username ?? "",
      category: (post) => post.category ?? "",
      date: (post) => new Date(post.createdAt).getTime(),
    },
    initialSort: "date",
    initialDir: "desc",
  });

  const categoryOptions = useMemo(() => {
    const all = new Set(categories);
    posts.forEach((post) => post.category && all.add(post.category));
    return [...all].sort((a, b) => a.localeCompare(b));
  }, [categories, posts]);

  const startEdit = (post: Post) =>
    setEditing({ id: post._id, title: post.title, category: post.category ?? "" });

  const save = async (post: Post) => {
    if (!editing || !token) return;
    const title = editing.title.trim();
    if (title.length < 3) {
      toast.error("A title needs at least 3 characters.");
      return;
    }
    setSaving(true);
    try {
      await updatePost(
        {
          title,
          description: post.description,
          excerpt: post.excerpt,
          category: editing.category,
        },
        post._id,
        token
      );
      setEditing(null);
      toast.success("Post updated");
      await Promise.resolve(dispatch(getAllPosts()));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = (post: Post) =>
    confirmDelete({
      title: "Delete Post?",
      text: "This action cannot be undone. The post and all its comments will be permanently removed.",
      onConfirm: () => dispatch(deletePost(post._id)),
    });

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        <PageHead title="Posts" subtitle={`${postsCount} posts in all. Search, sort, edit in place or remove one.`}>
          <Link
            to="/posts/create-post"
            className="inline-flex h-10 items-center gap-2 rounded-pill border border-solid border-accent bg-accent px-5 text-[14px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink"
          >
            <i className="bi bi-plus-circle"></i>
            New Post
          </Link>
        </PageHead>

        <Toolbar state={table} placeholder="Search title, author or category" unit="posts" />

        <div className="overflow-hidden rounded-lg border border-solid border-line bg-surface">
          {loading ? (
            <EmptyBlock icon="bi bi-hourglass-split" title="Loading posts" text="One moment." />
          ) : table.rows.length === 0 ? (
            <EmptyBlock
              icon="bi bi-journal-x"
              title="No posts found"
              text={table.query ? "Nothing matches that search." : "Nothing has been written yet."}
            />
          ) : (
            <table className="admin-dash">
              <thead>
                <tr>
                  <SortHead label="Post" sortKey="title" state={table} />
                  <SortHead label="Author" sortKey="author" state={table} />
                  <SortHead label="Category" sortKey="category" state={table} />
                  <SortHead label="Written" sortKey="date" state={table} />
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((post) => {
                  const isEditing = editing?.id === post._id;
                  return (
                    <tr key={post._id}>
                      <td className="cell-main" data-label="Post">
                        {isEditing ? (
                          <input
                            className="field"
                            value={editing.title}
                            aria-label="Post title"
                            onChange={(event) => setEditing({ ...editing, title: event.target.value })}
                          />
                        ) : (
                          <div className="cell-title">
                            <strong>{post.title}</strong>
                            <span>{post.commentCount ?? post.comments?.length ?? 0} comments</span>
                          </div>
                        )}
                      </td>
                      <td data-label="Author">
                        <div className="cell-person">
                          {post.user?.profilePhoto?.url ? (
                            <img src={post.user.profilePhoto.url} alt={post.user.username} />
                          ) : (
                            <span className="avatar-letter">{initialsOf(post.user?.username)}</span>
                          )}
                          <span className="cell-title">
                            <strong>{post.user?.username}</strong>
                          </span>
                        </div>
                      </td>
                      <td data-label="Category">
                        {isEditing ? (
                          <select
                            className="field"
                            value={editing.category}
                            aria-label="Post category"
                            onChange={(event) => setEditing({ ...editing, category: event.target.value })}
                          >
                            {categoryOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="chip">{post.category}</span>
                        )}
                      </td>
                      <td data-label="Written">
                        <span className="cell-note">{day(post.createdAt)}</span>
                      </td>
                      <td className="cell-actions" data-label="Actions">
                        <div className="row-actions">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="btn-mini is-save"
                                onClick={() => save(post)}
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
                              <button type="button" className="btn-mini" onClick={() => startEdit(post)}>
                                <i className="bi bi-pencil"></i>
                                Edit
                              </button>
                              <Link to={`/posts/details/${post._id}`} className="btn-mini">
                                <i className="bi bi-eye"></i>
                                View
                              </Link>
                              <button type="button" className="btn-mini is-danger" onClick={() => remove(post)}>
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

export default PostsTable;
