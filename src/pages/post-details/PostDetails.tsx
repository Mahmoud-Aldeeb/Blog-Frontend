import ComposerBox from "../../components/composer/ComposerBox";
import LikersButton from "../../components/people/LikersButton";
import BookmarkButton from "../../components/posts/BookmarkButton";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import AddComment from "../../components/comments/AddComment";
import CommentList from "../../components/comments/CommentList";
import "./post-details.css";
import UpdatePostModal from "./UpdatePostModal";
import { SkeletonFeed } from "../../components/ui/States";
import { firstLetter, formatDate } from "../../lib/formatDate";
import { useDocumentMeta } from "../../lib/useDocumentMeta";
import { toast } from "react-toastify";
import swal from "sweetalert";
import { useSelector, useDispatch } from "react-redux";
import {
  deletePost,
  fetchSinglePost,
  toggleLikePost,
  updatePostImage,
} from "../../redux/apiCalls/postApiCall";
import type { AppDispatch, RootState } from "../../types";

const PostDetails = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { post } = useSelector((state: RootState) => state.post);
  const { user } = useSelector((state: RootState) => state.auth);

  const { id } = useParams<{ id: string }>();
  // const post = posts.find((p) => p._id === parseInt(id));

  const [updatePost, setUpdatePost] = useState(false);

  // The tab, the description and the preview tags belong to this post, not to
  // the site as a whole.
  useDocumentMeta({
    title: post?.title ? `${post.title} | Blog` : "Blog",
    description: post?.excerpt || (post?.description ? post.description.replace(/\s+/g, " ").slice(0, 180) : undefined),
    image: post?.image?.url,
    url: id ? `${window.location.origin}/posts/details/${id}` : undefined,
    type: post ? "article" : "website",
  });
  const wordCount = post?.description ? post.description.trim().split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.round(wordCount / 200));
  const [file, setFile] = useState<File | null>(null);
  // const [likes, setLikes] = useState(post.likes?.length || 0);
  // const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) dispatch(fetchSinglePost(id));
  }, [id, dispatch]);

  // Update Image Submit Handler
  const updateImageSubmitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return toast.warning("There is no file!");
    const formData = new FormData();
    formData.append("image", file);
    if (!post?._id) return;
    dispatch(updatePostImage(formData, post._id));
  };

  const navigate = useNavigate();

  // Delete Post Handler
  const deletePostHandler = () => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this post!",
      icon: "warning",
      // sweetalert's types reject `true` here; it is the plain confirm pair.
      buttons: true as unknown as (string | boolean)[],
      dangerMode: true,
    }).then((willDelete) => {
      if (willDelete) {
        if (!post?._id) return;
        dispatch(deletePost(post._id));
        navigate(`/profile/${user?._id}`);
      } else {
        swal("Action cancelled!");
      }
    });
  };

  // Handle Like
  // const handleLike = () => {
  //   if (isLiked) {
  //     setLikes((prev) => prev - 1);
  //     setIsLiked(false);
  //   } else {
  //     setLikes((prev) => prev + 1);
  //     setIsLiked(true);
  //   }
  // };

  if (!post) {
    return (
      <div className="page-wrapper pb-6">
        <div className="post-hero-section relative mx-auto max-w-wide px-6 pt-6 max-[820px]:px-0 max-[820px]:pt-0">
          <div className="relative aspect-[21/9] overflow-hidden rounded-lg bg-chip max-[820px]:aspect-[4/3] max-[820px]:rounded-none" />
        </div>
        <div className="mx-auto max-w-col px-6 pt-7 max-[820px]:px-4 max-[820px]:pt-5">
          <SkeletonFeed count={1} />
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper pb-6">
      <div className="mx-auto max-w-wide max-[820px]:px-4">
        {/* Post Hero Section */}
        <div className="post-hero-section relative mx-auto max-w-wide px-6 pt-6 max-[820px]:px-0 max-[820px]:pt-0">
          <div className="relative aspect-[21/9] overflow-hidden rounded-lg bg-chip max-[820px]:aspect-[4/3] max-[820px]:rounded-none">
            <img
              src={file ? URL.createObjectURL(file) : post?.image?.url}
              alt={post?.title}
              className="h-full w-full object-cover"
            />

            {user?._id === post?.user?._id && (
              <form
                onSubmit={updateImageSubmitHandler}
                className="image-upload-form"
              >
                <label htmlFor="file" className="image-upload-label">
                  <div className="upload-icon-wrapper">
                    <i className="bi bi-cloud-arrow-up-fill"></i>
                  </div>
                  <span>Change Image</span>
                </label>
                <input
                  type="file"
                  id="file"
                  name="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  style={{ display: "none" }}
                />
                {file && (
                  <button type="submit" className="upload-submit-btn">
                    <i className="bi bi-check-circle-fill"></i>
                    Upload
                  </button>
                )}
              </form>
            )}
          </div>

          {/* Category Badge */}
          <div className="post-category-badge">
            <Link to={`/posts?category=${encodeURIComponent(post?.category)}`}>
              {post?.category}
            </Link>
          </div>
        </div>

        {/* Post Content */}
        <div className="mx-auto max-w-col px-6 pt-7 max-[820px]:px-4 max-[820px]:pt-5">
          {/* Post Header */}
          <div className="post-header mb-[26px] flex flex-col gap-4 border-b border-line pb-5">
            <div className="post-meta">
              <div className="post-date">
                <i className="bi bi-calendar3"></i>
                <span>{formatDate(post?.createdAt)}</span>
              </div>
              <div className="inline-flex items-center gap-[6px] text-[13px] text-muted">
                <i className="bi bi-clock"></i>
                <span>{readTime} min read</span>
              </div>
            </div>

            <div className="author-section">
              <div className="author-avatar">
                {post?.user?.profilePhoto?.url ? (
                  <img
                    src={post.user.profilePhoto.url}
                    alt={post?.user?.username}
                  />
                ) : (
                  <span className="author-avatar-fallback">
                    {firstLetter(post?.user?.username)}
                  </span>
                )}
              </div>
              <div className="author-info">
                <Link
                  to={`/profile/${post?.user?._id}`}
                  className="author-name"
                >
                  {post?.user.username}
                </Link>
                <span className="block text-[13px] text-muted">
                  {post?.user?.bio || "Writes on Blog"}
                </span>
              </div>
            </div>
          </div>

          {/* Post Description */}
          <div className="post-description">
            <h1 className="post-title">{post?.title}</h1>
            {post?.excerpt ? (
              <p className="post-excerpt">{post.excerpt}</p>
            ) : null}
            {post?.description
              ?.split("\n")
              .filter((paragraph) => paragraph.trim() !== "")
              .map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>

          {/* Post Actions */}
          <div className="mt-[30px] flex flex-wrap items-center justify-between gap-4 border-t border-line pt-[22px]">
            <div className="flex items-center gap-[10px]">
              <button
                className={`inline-flex h-[34px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid px-[14px] text-[13.5px] font-medium ${user && post?.likes?.includes(user?._id) ? "border-[#f0d5d9] bg-[#fdf2f4] text-like" : "border-line bg-surface text-body hover:border-[#f0d5d9] hover:text-like"}`}
                onClick={() =>
                  user ? dispatch(toggleLikePost(post?._id)) : navigate("/login")
                }
              >
                <i
                  className={`bi ${
                    user && post?.likes?.includes(user?._id)
                      ? "bi-heart-fill"
                      : "bi-heart"
                  }`}
                ></i>
                <span className="inline-flex items-baseline gap-[4px]"><span>{post?.likes?.length || 0}</span><span>Likes</span></span>
              </button>

              <LikersButton kind="posts" id={post?._id} count={post?.likes?.length || 0} />

              <BookmarkButton postId={post?._id} withLabel />

              {/* <div className="share-section">
                <span>Share:</span>
                <div className="share-icons">
                  <i className="bi bi-facebook"></i>
                  <i className="bi bi-twitter"></i>
                  <i className="bi bi-linkedin"></i>
                  <i className="bi bi-link-45deg"></i>
                </div>
              </div> */}
            </div>

            {user?._id === post?.user?._id && (
              <div className="flex gap-2">
                <button
                  className="inline-flex items-center justify-center gap-2 h-[38px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
                  onClick={() => setUpdatePost(true)}
                >
                  <i className="bi bi-pencil-square"></i>
                  Edit
                </button>
                <button className="inline-flex items-center gap-[7px] h-[38px] px-[14px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[14px] font-semibold text-danger hover:bg-[#fbeae8]" onClick={deletePostHandler}>
                  <i className="bi bi-trash-fill"></i>
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mx-auto mt-11 max-w-col px-6 max-[820px]:px-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="inline-flex items-center gap-2 text-[20px] font-bold">
            <i className="bi bi-chat-left-text text-[16px] text-accent"></i>
            Comments
          </h3>
          <div className="inline-flex h-[30px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid border-transparent bg-chip px-[14px] text-[13px] font-medium text-body">
            <i className="bi bi-chat-square-dots"></i>
            <span className="inline-flex items-baseline gap-[4px]"><span>{post?.comments?.length || 0}</span><span>Comments</span></span>
          </div>
        </div>

        {user ? (
          <AddComment postId={post?._id} />
        ) : (
          <p className="mb-3 text-[14px] text-muted">Please log in to add a comment.</p>
        )}
        <CommentList comments={post?.comments} />

        <div className="mt-10"><ComposerBox /></div>
      </div>


      {updatePost && post && (
        <UpdatePostModal post={post} setUpdatePost={setUpdatePost} />
      )}
    </div>
  );
};

export default PostDetails;
