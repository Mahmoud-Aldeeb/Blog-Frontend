import "./profile.css";
// import { posts } from "../../dummyData";
import { useEffect, useRef, useState } from "react";
import UpdateProfileModal from "./UpdateProfileModal";
import swal from "sweetalert";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteProfile,
  getUserProfile,
  uploadProfilePhoto,
} from "../../redux/apiCalls/profileApiCall";
import {
  getErrorMessage,
  prepareProfilePhoto,
} from "../../utils/imageUpload";
import { useParams, useNavigate } from "react-router-dom";
import PostItem from "../../components/posts/PostItem";
import PeopleModal from "../../components/people/PeopleModal";
import {
  fetchFollowState,
  fetchFollowers,
  fetchFollowing,
  followUser,
  unfollowUser,
} from "../../services/users";
import { logoutUser } from "../../redux/apiCalls/authApiCall";
import type { FormEvent } from "react";
import type { AppDispatch, RootState } from "../../types";

const Profile = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile, loading, isProfileDeleted } = useSelector(
    (state: RootState) => state.profile
  );
  const { user } = useSelector((state: RootState) => state.auth);
  // const { postsCount } = useSelector((state) => state.post);
  const [updateProfile, setUpdateProfile] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { id } = useParams<{ id: string }>();

  // Follow state for someone else's profile. Counts come with the profile and
  // are adjusted from the server's answer after each click.
  const [isFollowing, setIsFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [people, setPeople] = useState<"followers" | "following" | null>(null);
  useEffect(() => {
    if (id) dispatch(getUserProfile(id));
    window.scrollTo(0, 0);
  }, [dispatch, id]);

  const navigate = useNavigate();

  useEffect(() => {
    setFollowersCount(profile?.followersCount ?? 0);
  }, [profile?._id, profile?.followersCount]);

  useEffect(() => {
    setIsFollowing(false);
    if (user?.token && id && user._id !== id) {
      fetchFollowState(id, user.token)
        .then(setIsFollowing)
        .catch(() => undefined);
    }
  }, [id, user?._id, user?.token]);

  const toggleFollow = async () => {
    if (!user?.token) return navigate("/login");
    if (!profile || profile._id !== id || followBusy) return;
    setFollowBusy(true);
    const wasFollowing = isFollowing;
    setIsFollowing(!wasFollowing);
    setFollowersCount((n) => Math.max(0, n + (wasFollowing ? -1 : 1)));
    try {
      const result = wasFollowing
        ? await unfollowUser(profile._id, user.token)
        : await followUser(profile._id, user.token);
      setIsFollowing(result.isFollowing);
      setFollowersCount(result.followersCount);
    } catch {
      setIsFollowing(wasFollowing);
      setFollowersCount((n) => Math.max(0, n + (wasFollowing ? 1 : -1)));
      toast.error("Could not update follow. Try again.");
    } finally {
      setFollowBusy(false);
    }
  };

  useEffect(() => {
    if (isProfileDeleted) {
      navigate("/");
    }
  }, [isProfileDeleted, navigate]);

  // One object URL per picked file, released when the file changes.
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const clearSelectedFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Form Submit Handler
  const formSubmitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return toast.warning("Please select an image first!");
    if (uploading) return undefined;

    setUploading(true);
    try {
      // Shrink the photo in the browser first: the API (behind Vercel) rejects
      // any request body over 4.5 MB, which is smaller than most phone photos.
      const prepared = await prepareProfilePhoto(file);

      const formData = new FormData();
      formData.append("image", prepared);

      const result = await dispatch(uploadProfilePhoto(formData));

      if (result && result.ok) {
        clearSelectedFile();
        // Read the photo back from the server so the page shows the stored file.
        if (id) dispatch(getUserProfile(id));
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  // Delete Account Handler
  const deleteAccountHandler = () => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover your account!",
      icon: "warning",
      buttons: true as unknown as (string | boolean)[],
      dangerMode: true,
    }).then((isOk) => {
      if (isOk) {
        if (!user?._id) return;
        dispatch(deleteProfile(user._id));
        dispatch(logoutUser());
      }
    });
  };

  const profilePosts = profile?.posts || [];
  const likesReceived = profilePosts.reduce(
    (total, post) => total + (post?.likes?.length || 0),
    0
  );
  const repliesReceived =
    typeof profile?.repliesReceived === "number"
      ? profile.repliesReceived
      : profilePosts.reduce(
          (total, post) =>
            total + (post?.commentCount ?? post?.comments?.length ?? 0),
          0
        );
  const initials = (profile?.username || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="profile-wrapper">
      <div className="profile-hero">
        <div className="profile-hero-background">
          <div className="profile-hero-particles">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="profile-hero-particle"></div>
            ))}
          </div>
          <div className="profile-hero-overlay"></div>
        </div>

        <div className="profile-container">
          <div className="profile-content">
            <div className="profile-header-section">
              <div className="profile-avatar-wrapper">
                <div className="profile-avatar-container">
                  {preview || profile?.profilePhoto?.url ? (
                    <img
                      src={preview || profile?.profilePhoto?.url}
                      alt="Profile Avatar"
                      className="profile-avatar-image"
                    />
                  ) : (
                    <span className="profile-avatar-initials">{initials}</span>
                  )}
                  {user?._id === profile?._id && (
                    <form
                      onSubmit={formSubmitHandler}
                      className="profile-avatar-form"
                    >
                      <label
                        htmlFor="profile-avatar-input"
                        className="profile-avatar-upload-btn"
                      >
                        <i className="bi bi-camera-fill"></i>
                        <span>Change Photo</span>
                      </label>
                      <input
                        type="file"
                        id="profile-avatar-input"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                      {file && (
                        <button
                          type="submit"
                          className="profile-avatar-save-btn"
                          disabled={uploading}
                        >
                          <i className="bi bi-check-lg"></i>
                          {uploading ? "Saving..." : "Save"}
                        </button>
                      )}
                    </form>
                  )}
                </div>

                {/* <div className="profile-badge">
                  <i className="bi bi-star-fill"></i>
                  <span>Pro Member</span>
                </div> */}
              </div>

              <div className="profile-info">
                <div className="profile-header-top">
                  <h1 className="profile-username">{profile?.username}</h1>
                  <div className="profile-actions">
                    {user?._id === profile?._id && (
                      <button
                        className="profile-action-btn edit-btn"
                        onClick={() => setUpdateProfile(true)}
                      >
                        <i className="bi bi-pencil-fill"></i>
                        Edit profile
                      </button>
                    )}
                    {profile?._id === id && user?._id !== profile?._id && (
                      <button
                        type="button"
                        className={`profile-action-btn ${
                          isFollowing ? "follow-btn is-following" : "follow-btn"
                        }`}
                        onClick={toggleFollow}
                        disabled={followBusy}
                        aria-pressed={isFollowing}
                      >
                        <i className={`bi ${isFollowing ? "bi-person-check-fill" : "bi-person-plus-fill"}`}></i>
                        {isFollowing ? "Following" : "Follow"}
                      </button>
                    )}
                    <button className="profile-action-btn share-btn">
                      <i className="bi bi-share-fill"></i>
                      Share
                    </button>
                  </div>
                </div>

                <p className="profile-bio">
                  {profile?.bio || "No bio yet."}
                </p>

                <div className="profile-meta">
                  <div className="profile-meta-item">
                    <i className="bi bi-calendar-check"></i>
                    <span>
                      Joined{" "}
                      {new Date(profile?.createdAt ?? "").toLocaleDateString("en-GB", {
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-stats">
              <div className="stat-card">
                <div className="stat-content">
                  <span className="stat-number">{profilePosts.length}</span>
                  <span className="stat-label">posts</span>
                </div>
              </div>

              <button type="button" className="stat-card cursor-pointer" onClick={() => setPeople("followers")}>
                <div className="stat-content">
                  <span className="stat-number">{followersCount}</span>
                  <span className="stat-label">{followersCount === 1 ? "follower" : "followers"}</span>
                </div>
              </button>

              <button type="button" className="stat-card cursor-pointer" onClick={() => setPeople("following")}>
                <div className="stat-content">
                  <span className="stat-number">{profile?.followingCount ?? 0}</span>
                  <span className="stat-label">following</span>
                </div>
              </button>

              <div className="stat-card">
                <div className="stat-content">
                  <span className="stat-number">{likesReceived}</span>
                  <span className="stat-label">likes received</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-content">
                  <span className="stat-number">{repliesReceived}</span>
                  <span className="stat-label">replies received</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-posts-section">
        <div className="profile-container">
          <div className="section-header">
            <h2 className="section-title">Posts</h2>
            <p className="section-subtitle">
              Everything {profile?.username} has published
            </p>
          </div>

          <div className="profile-posts-container">
            {profile?.posts?.map((post) => (
              <PostItem
                key={post?._id}
                post={post}
                username={profile?.username}
                userId={profile?._id}
              />
            ))}
          </div>
        </div>
      </div>

      {user?._id === profile?._id && (
        <div className="profile-danger-zone">
          <div className="profile-container">
            <div className="danger-zone-header">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <h3>Danger Zone</h3>
            </div>
            <p className="danger-zone-description">
              Once you delete your account, there is no going back. Please be
              certain.
            </p>
            <button
              onClick={deleteAccountHandler}
              className="inline-flex items-center gap-[7px] h-[38px] px-[14px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[14px] font-semibold text-danger hover:bg-[#fbeae8]"
            >
              <i className="bi bi-trash-fill"></i>
              {loading ? "Deleting..." : "Delete Your Account"}
              {/* Delete Your Account */}
            </button>
          </div>
        </div>
      )}

      {people && profile && (
        <PeopleModal
          title={people === "followers" ? "Followers" : "Following"}
          emptyText={
            people === "followers"
              ? `No one follows ${profile.username} yet.`
              : `${profile.username} is not following anyone yet.`
          }
          load={(page) =>
            people === "followers"
              ? fetchFollowers(profile._id, page)
              : fetchFollowing(profile._id, page)
          }
          onClose={() => setPeople(null)}
        />
      )}

      {updateProfile && profile && (
        <UpdateProfileModal
          profile={profile}
          setUpdateProfile={setUpdateProfile}
        />
      )}
    </div>
  );
};

export default Profile;
