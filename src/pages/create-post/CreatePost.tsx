import "./create-post.css";
import { useState, useEffect, useRef } from "react";
import type { ChangeEvent, DragEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { createPost } from "../../redux/apiCalls/postApiCall";
import { fetchCategory } from "../../redux/apiCalls/categoryApiCall";
import { formatDate } from "../../lib/formatDate";
import type { AppDispatch, RootState } from "../../types";

const DRAFT_KEY = "blog-draft-v1";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_STORED_IMAGE = 1.4 * 1024 * 1024;

// A textarea that grows with what is written in it, so the page reads
// like a finished post instead of a box with a scrollbar.
interface WritingLineProps {
  value: string;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

interface Draft {
  title: string;
  excerpt: string;
  description: string;
  category: string;
  savedAt: number;
  image?: string;
}

type SaveState = "idle" | "saving" | "saved";
type FieldErrors = Record<string, string>;

const WritingLine = ({
  value,
  onChange,
  className,
  placeholder,
  autoFocus,
}: WritingLineProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      className={className}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      autoFocus={autoFocus}
      spellCheck="true"
    />
  );
};

const CreatePost = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, isPostCreated } = useSelector(
    (state: RootState) => state.post
  );
  const { categories } = useSelector((state: RootState) => state.category);
  const { user } = useSelector((state: RootState) => state.auth);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [coverError, setCoverError] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [restored, setRestored] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);
  const hydrated = useRef(false);

  const wordCount = description.trim()
    ? description.trim().split(/\s+/).length
    : 0;
  const readTime = Math.max(1, Math.round(wordCount / 200));
  const bodyReady = description.trim().length >= 10;
  const canPublish = title.trim() !== "" && bodyReady;
  const started =
    title.trim() !== "" || description.trim() !== "" || excerpt.trim() !== "";

  const publishReason = !title.trim()
    ? "Add a title to publish"
    : !bodyReady
      ? "Write the body to publish"
      : "";

  // ---------- draft autosave ----------
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) {
        hydrated.current = true;
        return;
      }
      const draft = JSON.parse(raw);
      if (draft && (draft.title || draft.description || draft.excerpt)) {
        setTitle(draft.title || "");
        setExcerpt(draft.excerpt || "");
        setDescription(draft.description || "");
        setCategory(draft.category || "");
        if (draft.image) setPreviewImage(draft.image);
        setRestored(true);
      }
    } catch (error) {
      localStorage.removeItem(DRAFT_KEY);
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    if (!title && !description && !excerpt && !category) {
      localStorage.removeItem(DRAFT_KEY);
      setSaveState("idle");
      return;
    }
    setSaveState("saving");
    const timer = setTimeout(() => {
      try {
        const draft: Draft = {
          title,
          excerpt,
          description,
          category,
          savedAt: Date.now(),
        };
        if (previewImage && previewImage.length < MAX_STORED_IMAGE) {
          draft.image = previewImage;
        }
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        setSaveState("saved");
      } catch (error) {
        setSaveState("idle");
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [title, excerpt, description, category, previewImage]);

  // ---------- cover image ----------
  const acceptFile = (selectedFile: File | null | undefined) => {
    setCoverError("");
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      setCoverError("That file is not an image. Use a JPG, PNG or WEBP.");
      return;
    }
    if (selectedFile.size > MAX_IMAGE_BYTES) {
      setCoverError("That image is over 5 MB. Try a smaller one.");
      return;
    }
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () =>
      setPreviewImage(typeof reader.result === "string" ? reader.result : null);
    reader.onerror = () => setCoverError("That image could not be read. Try another file.");
    reader.readAsDataURL(selectedFile);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) =>
    acceptFile(e.target.files?.[0]);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files[0]);
  };

  const removeCover = () => {
    setFile(null);
    setPreviewImage(null);
    setCoverError("");
    if (fileInput.current) fileInput.current.value = "";
  };

  // ---------- publish ----------
  const publish = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FieldErrors = {};
    if (!title.trim()) nextErrors.title = "Give the post a title.";
    if (!bodyReady) nextErrors.body = "The body needs at least 10 characters.";
    if (!category) nextErrors.category = "Pick a category for the post.";
    if (!file) nextErrors.cover = "Add a cover image before publishing.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    formData.append("title", title);
    formData.append("excerpt", excerpt);
    formData.append("description", description);
    formData.append("category", category);

    setUploadProgress(0);
    dispatch(
      createPost(formData, {
        onProgress: (percent) => setUploadProgress(percent),
        onError: (message) => {
          setUploadProgress(null);
          setCoverError(message || "The image did not upload. Try again or pick another file.");
        },
      })
    );
  };

  const discard = () => {
    if (!started) return navigate(-1);
    if (!window.confirm("Discard this draft?")) return;
    localStorage.removeItem(DRAFT_KEY);
    navigate(-1);
  };

  useEffect(() => {
    if (isPostCreated) {
      localStorage.removeItem(DRAFT_KEY);
      navigate("/");
    }
  }, [isPostCreated, navigate]);

  useEffect(() => {
    dispatch(fetchCategory());
  }, [dispatch]);

  const clearError = (field: string) =>
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });

  return (
    <div className="post-details-wrapper page-wrapper compose-page">
      <form onSubmit={publish} noValidate>
        <div className="post-details-container">
          {/* Cover sits where the cover sits on the published post */}
          <div className="post-hero-section relative mx-auto w-full max-w-wide px-6 pt-6 max-[820px]:px-0 max-[820px]:pt-0">
            <div
              className={`post-image-container relative w-full aspect-[21/9] overflow-hidden rounded-lg bg-chip max-[820px]:aspect-[4/3] max-[820px]:rounded-none compose-cover ${
                previewImage ? "" : "is-empty"
              } ${dragging ? "is-dragging" : ""} ${
                coverError ? "has-error" : ""
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              {previewImage ? (
                <>
                  <img src={previewImage} alt="" className="post-hero-image" />
                  {uploadProgress !== null && (
                    <div className="compose-progress">
                      <div className="compose-progress-track">
                        <div
                          className="compose-progress-fill"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <span>
                        {uploadProgress < 100
                          ? `Uploading cover ${uploadProgress}%`
                          : "Finishing up"}
                      </span>
                    </div>
                  )}
                  {uploadProgress === null && (
                    <div className="compose-cover-actions">
                      <button
                        type="button"
                        className="compose-cover-btn"
                        onClick={() => fileInput.current?.click()}
                      >
                        <i className="bi bi-arrow-repeat"></i>
                        Change
                      </button>
                      <button
                        type="button"
                        className="compose-cover-btn"
                        onClick={removeCover}
                      >
                        <i className="bi bi-x-lg"></i>
                        Remove
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  className="compose-cover-empty"
                  onClick={() => fileInput.current?.click()}
                >
                  <i className="bi bi-image"></i>
                  <span>
                    {dragging ? "Drop it here" : "Add a cover image"}
                  </span>
                  <em>Drag a file in, or click to choose one</em>
                </button>
              )}
              <input
                ref={fileInput}
                type="file"
                id="file"
                name="file"
                accept="image/*"
                onChange={handleFileChange}
                className="compose-file-input"
              />
            </div>

            {coverError && (
              <p className="compose-error compose-cover-error">
                {coverError}
                <button type="button" onClick={() => fileInput.current?.click()}>
                  Try another image
                </button>
              </p>
            )}

            <div className="post-category-badge compose-category">
              <button
                type="button"
                className={`compose-category-btn ${errors.category ? "has-error" : ""}`}
                onClick={() => setCategoryOpen((open) => !open)}
              >
                {category || "Pick a category"}
                <i className="bi bi-chevron-down"></i>
              </button>
              {categoryOpen && (
                <div className="compose-category-menu">
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      className={cat.title === category ? "is-current" : ""}
                      onClick={() => {
                        setCategory(cat.title);
                        setCategoryOpen(false);
                        clearError("category");
                      }}
                    >
                      {cat.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* The page itself: date, author, then the writing */}
          <div className="post-content-container mx-auto max-w-col px-6 pt-7 max-[820px]:px-4 max-[820px]:pt-5">
            <div className="post-header">
              <div className="post-meta">
                <div className="post-date">
                  <i className="bi bi-calendar3"></i>
                  <span>{formatDate(new Date())}</span>
                </div>
                <div className="post-read-time">
                  <i className="bi bi-clock"></i>
                  <span>{readTime} min read</span>
                </div>
              </div>

              <div className="author-section">
                <div className="author-avatar">
                  {user?.profilePhoto?.url ? (
                    <img src={user.profilePhoto.url} alt={user?.username} />
                  ) : (
                    <span className="author-avatar-fallback">
                      {(user?.username || "?").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="author-info">
                  <span className="author-name">{user?.username}</span>
                  <span className="author-bio">
                    {user?.bio || "Writes on Blog"}
                  </span>
                </div>
              </div>
            </div>

            <div className="post-description pb-10">
              <WritingLine
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError("title");
                }}
                className={`block w-full resize-none overflow-hidden border-0 bg-transparent p-0 pl-[3px] -ml-[3px] font-display text-[36px] font-bold leading-[1.15] tracking-[-0.03em] text-ink mb-[14px] placeholder:text-[rgba(23,24,26,0.24)] outline-none max-[720px]:text-[28px] ${
                  errors.title
                    ? "rounded-sm shadow-[0_0_0_2px_rgba(179,53,47,0.35)]"
                    : ""
                }`}
                placeholder="The title, the way it should read."
                autoFocus
              />
              {errors.title && (
                <p className="mt-[10px] mb-0 flex items-center gap-[10px] text-[13.5px] text-danger">{errors.title}</p>
              )}
              <WritingLine
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value.slice(0, 240))}
                className="block w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-[19px] leading-[1.5] text-muted mb-6 placeholder:text-[rgba(23,24,26,0.24)] outline-none max-[720px]:text-[17px]"
                placeholder="One line that makes someone keep reading."
              />
              <WritingLine
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearError("body");
                }}
                className={`block w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-[17px] leading-[1.75] text-body min-h-[30vh] placeholder:text-[rgba(23,24,26,0.24)] outline-none max-[720px]:text-[16.5px] ${
                  errors.body
                    ? "rounded-sm shadow-[0_0_0_2px_rgba(179,53,47,0.35)]"
                    : ""
                }`}
                placeholder="Start writing. Empty line for a new paragraph."
              />
              {errors.body && <p className="mt-[10px] mb-0 flex items-center gap-[10px] text-[13.5px] text-danger">{errors.body}</p>}
              {errors.category && (
                <p className="mt-[10px] mb-0 flex items-center gap-[10px] text-[13.5px] text-danger">{errors.category}</p>
              )}
              {errors.cover && <p className="mt-[10px] mb-0 flex items-center gap-[10px] text-[13.5px] text-danger">{errors.cover}</p>}
            </div>
          </div>
        </div>

        {/* Quiet controls, out of the reading column */}
        {started && (
          <div className="fixed right-6 bottom-6 z-40 flex items-center gap-[10px] max-[720px]:left-4 max-[720px]:right-4 max-[720px]:bottom-[calc(84px_+_env(safe-area-inset-bottom,0px))] max-[720px]:justify-end max-[720px]:z-[80]">
            <span className="text-[13px] text-muted max-[720px]:mr-auto">
              {restored && saveState === "idle"
                ? "Draft restored"
                : saveState === "saving"
                  ? "Saving..."
                  : saveState === "saved"
                    ? "Draft saved"
                    : ""}
            </span>
            <button type="button" className="cursor-pointer border-0 bg-transparent px-[6px] py-0 font-ui text-[14px] text-muted hover:text-ink" onClick={discard}>
              Discard
            </button>
            {publishReason && (
              <span className="text-[13px] text-muted max-[720px]:hidden">
                {publishReason}
              </span>
            )}
            <button
              type="submit"
              className="inline-flex h-11 items-center rounded-pill border-0 bg-accent px-[22px] font-ui text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(14,92,74,0.22)] disabled:cursor-default disabled:opacity-70"
              disabled={!canPublish || loading}
              title={publishReason || "Publish this post"}
            >
              {loading ? "Publishing..." : "Publish"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default CreatePost;
