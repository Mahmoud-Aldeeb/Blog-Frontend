import "./update-profile-modal.css";
import { toast } from "react-toastify";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useDispatch } from "react-redux";
import { updateProfile } from "../../redux/apiCalls/profileApiCall";
import type { AppDispatch, ProfileUser } from "../../types";

interface UpdateProfileModalProps {
  setUpdateProfile: (value: boolean) => void;
  profile: ProfileUser;
}

interface ProfileFormData {
  username: string;
  bio: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// const user = {
//   username: "Youssef Abbas",
//   email: "youssef@example.com",
//   bio: "Hello! I'm a passionate web developer with expertise in React, Node.js, and modern web technologies. I love creating beautiful and functional applications.",
//   location: "Cairo, Egypt",
// };

const UpdateProfileModal = ({
  setUpdateProfile,
  profile,
}: UpdateProfileModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [formData, setFormData] = useState<ProfileFormData>({
    username: profile.username,
    bio: profile.bio ?? "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Form Submit Handler
  const formSubmitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // التحقق من كلمات المرور
    if (
      formData.newPassword &&
      formData.newPassword !== formData.confirmPassword
    ) {
      toast.error("New passwords don't match!");
      return;
    }

    if (formData.newPassword && !formData.currentPassword) {
      toast.error("Please enter current password to change password");
      return;
    }

    const updatedUser: { username: string; bio: string; password?: string } = {
      username: formData.username,
      bio: formData.bio,
    };

    if (formData.newPassword.trim() !== "") {
      updatedUser.password = formData.newPassword;
    }

    console.log("Updated User:", updatedUser);
    toast.success("Profile updated successfully!");

    if (!profile?._id) return;
    dispatch(updateProfile(profile._id, updatedUser));

    // إغلاق المودال بعد ثانية
    setUpdateProfile(false);
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-[rgba(23,24,26,0.45)] p-6 max-[820px]:items-end max-[820px]:p-0"
      onClick={() => setUpdateProfile(false)}
    >
      <div
        className="my-auto w-full max-w-[560px] max-h-[88vh] overflow-y-auto rounded-lg border border-solid border-line bg-surface p-6 shadow-[0_20px_60px_rgba(23,24,26,0.2)] max-[820px]:my-0 max-[820px]:max-h-[92vh] max-[820px]:max-w-none max-[820px]:rounded-b-none max-[820px]:rounded-t-[18px] max-[820px]:p-5"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-header-content">
            <div className="modal-icon">
              <i className="bi bi-person-badge-fill"></i>
            </div>
            <div className="modal-title-section">
              <h2 className="modal-title">Update Profile</h2>
            </div>
          </div>
          <button
            className="modal-close-btn"
            onClick={() => setUpdateProfile(false)}
            aria-label="Close"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <form onSubmit={formSubmitHandler} className="update-profile-form">
          <div className="form-sections">
            {/* Personal Information Section */}
            <div className="form-section">
              <div className="section-header">
                <i className="bi bi-person-circle"></i>
                <h3>Personal Information</h3>
              </div>

              <div className="mb-4">
                <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden" htmlFor="username">
                  <i className="bi bi-person-fill"></i>
                  Username
                </label>
                <input
                  name="username"
                  onChange={handleChange}
                  value={formData.username}
                  type="text"
                  id="username"
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                  placeholder="Enter your username"
                />
              </div>

              {/* <div className="mb-4">
                <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden" htmlFor="email">
                  <i className="bi bi-envelope-fill"></i>
                  Email Address
                </label>
                <input
                  name="email"
                  onChange={handleChange}
                  value={formData.email}
                  type="email"
                  id="email"
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                  placeholder="Enter your email"
                />
              </div> */}

              {/* <div className="mb-4">
                <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden" htmlFor="location">
                  <i className="bi bi-geo-alt-fill"></i>
                  Location
                </label>
                <input
                  name="location"
                  onChange={handleChange}
                  value={formData.location}
                  type="text"
                  id="location"
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                  placeholder="Enter your location"
                />
              </div> */}

              <div className="mb-4">
                <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden" htmlFor="bio">
                  <i className="bi bi-card-text"></i>
                  Bio
                </label>
                <textarea
                  name="bio"
                  onChange={handleChange}
                  value={formData.bio}
                  id="bio"
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] min-h-[120px] resize-y leading-[1.6]"
                  placeholder="Tell us about yourself..."
                  rows={4}
                />
                <div className="char-count">
                  {formData?.bio?.length}/500 characters
                </div>
              </div>
            </div>

            {/* Change Password Section */}
            <div className="form-section">
              <div className="section-header">
                <i className="bi bi-shield-lock-fill"></i>
                <h3>Change Password</h3>
              </div>

              <div className="password-note">
                <i className="bi bi-info-circle-fill"></i>
                Leave blank if you don't want to change your password
              </div>

              <div className="mb-4">
                <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden" htmlFor="currentPassword">
                  <i className="bi bi-key-fill"></i>
                  Current Password
                </label>
                <div className="password-input-wrapper">
                  <input
                    name="currentPassword"
                    onChange={handleChange}
                    value={formData.currentPassword}
                    type="password"
                    id="currentPassword"
                    className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                    placeholder="Enter current password"
                  />
                  <i className="bi bi-eye-fill password-toggle"></i>
                </div>
              </div>

              <div className="mb-4">
                <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden" htmlFor="newPassword">
                  <i className="bi bi-key"></i>
                  New Password
                </label>
                <div className="password-input-wrapper">
                  <input
                    name="newPassword"
                    onChange={handleChange}
                    value={formData.newPassword}
                    type="password"
                    id="newPassword"
                    className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                    placeholder="Enter new password"
                  />
                  <i className="bi bi-eye-fill password-toggle"></i>
                </div>
              </div>

              <div className="mb-4">
                <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden" htmlFor="confirmPassword">
                  <i className="bi bi-key"></i>
                  Confirm New Password
                </label>
                <div className="password-input-wrapper">
                  <input
                    name="confirmPassword"
                    onChange={handleChange}
                    value={formData.confirmPassword}
                    type="password"
                    id="confirmPassword"
                    className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                    placeholder="Confirm new password"
                  />
                  <i className="bi bi-eye-fill password-toggle"></i>
                </div>
              </div>

              <div className="password-strength">
                <div className="strength-label">Password Strength:</div>
                <div className="strength-meter">
                  <div className="strength-bar"></div>
                </div>
                <div className="strength-hints">
                  <i className="bi bi-check-circle-fill"></i>
                  Use at least 8 characters
                  <i className="bi bi-check-circle-fill"></i>
                  Include numbers and symbols
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
              onClick={() => setUpdateProfile(false)}
            >
              <i className="bi bi-x-circle"></i>
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white">
              <i className="bi bi-check-circle"></i>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProfileModal;
