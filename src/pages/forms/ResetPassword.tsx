import "./form.css";
import { toast } from "react-toastify";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getResetPassword,
  resetPassword,
} from "../../redux/apiCalls/passwordApiCall";
import type { AppDispatch, RootState } from "../../types";

const ResetPassword = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isError } = useSelector((state: RootState) => state.password);
  const [password, setPassword] = useState("");
  // const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { userId, token } = useParams<{ userId: string; token: string }>();

  useEffect(() => {
    if (userId && token) dispatch(getResetPassword(userId, token));
  }, [userId, token, dispatch]);

  // From Submit Handler
  const formSubmitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password.trim() === "") return toast.error("Password is required");
    // if (password !== confirmPassword)
    //   return toast.error("Passwords don't match");

    if (!userId || !token) return toast.error("This reset link is not valid");
    dispatch(resetPassword(password, { userId, token }));
  };

  return (
    <section className="flex min-h-[calc(100vh_-_68px)] items-center justify-center px-6 pt-12 pb-[72px] max-[820px]:min-h-[auto] max-[820px]:px-4 max-[820px]:pt-5 max-[820px]:pb-10">
      {isError ? (
        <h1>Not Found</h1>
      ) : (
        <div className="w-full max-w-[430px] rounded-lg border border-solid border-line bg-surface p-8 shadow-sm max-[820px]:p-[22px]">
          <div className="mb-[22px]">
            <div className="mb-5 flex items-center gap-[10px]">
              <div className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-accent text-[15px] text-white">
                B
              </div>
              <div>
                <h1 className="text-[17px] font-bold tracking-[-0.02em]">Blog</h1>
                <p className="text-[12.5px] text-muted">Notes from real projects</p>
              </div>
            </div>
            <h2 className="mb-[6px] text-[28px] font-bold tracking-[-0.03em] max-[820px]:text-[24px]">New Password</h2>
            <p className="text-[15px] text-muted">
              Create a strong new password for your account
            </p>
          </div>

          <form onSubmit={formSubmitHandler} className="form">
            <div className="mb-4">
              <label htmlFor="password" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                New Password
              </label>
              <div className="relative flex items-center">
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Enter your new password"
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] pr-[46px]"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i
                    className={`bi bi-eye${showPassword ? "" : "-slash"}`}
                  ></i>
                </button>
              </div>
            </div>

            {/* <div className="mb-4">
              <label htmlFor="confirmPassword" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                Confirm New Password
              </label>
              <div className="relative flex items-center">
                <input
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  value={confirmPassword}
                  type={showPassword ? "text" : "password"}
                  id="confirmPassword"
                  placeholder="Confirm your new password"
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] pr-[46px]"
                />
              </div>
            </div> */}

            <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 w-full mt-1">
              <i className="bi bi-check-circle"></i> Reset Password
            </button>
          </form>

          <div className="mt-5 text-center text-[14px] text-muted">
            Back to login? <Link to="/login" className="font-semibold text-accent hover:underline">Sign In</Link>
          </div>
        </div>
      )}
    </section>
  );
};

export default ResetPassword;
