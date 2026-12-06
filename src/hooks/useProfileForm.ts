import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { updateProfile } from "../redux/apiCalls/profileApiCall";
import type { AppDispatch, ProfileUser } from "../types";

export interface ProfileFormData {
  username: string;
  bio: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * The edit-profile form: its fields, the password rules and the submit. The
 * modal keeps the markup and closes itself through onSaved.
 */
export const useProfileForm = (profile: ProfileUser, onSaved: () => void) => {
  const dispatch = useDispatch<AppDispatch>();
  const [formData, setFormData] = useState<ProfileFormData>({
    username: profile.username,
    bio: profile.bio ?? "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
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
    if (formData.newPassword.trim() !== "") updatedUser.password = formData.newPassword;

    toast.success("Profile updated successfully!");
    if (!profile?._id) return;
    dispatch(updateProfile(profile._id, updatedUser));
    onSaved();
  };

  return { formData, handleChange, submit };
};
