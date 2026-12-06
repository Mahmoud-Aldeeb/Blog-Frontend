import "./form.css";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { useState } from "react";
import type { FormEvent } from "react";
import { useDispatch } from "react-redux";
import { forgotPassword } from "../../redux/apiCalls/passwordApiCall";
import type { AppDispatch } from "../../types";
const ForgotPassword = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState("");

  // From Submit Handler
  const formSubmitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (email.trim() === "") return toast.error("Email is required");

    dispatch(forgotPassword(email));
    toast.success("Reset instructions sent to your email!");
  };

  return (
    <div className="flex min-h-[calc(100vh_-_68px)] items-center justify-center px-6 pt-12 pb-[72px] max-[820px]:min-h-[auto] max-[820px]:px-4 max-[820px]:pt-5 max-[820px]:pb-10">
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
          <h2 className="mb-[6px] text-[28px] font-bold tracking-[-0.03em] max-[820px]:text-[24px]">Reset Password</h2>
          <p className="text-[15px] text-muted">
            Enter your email to receive reset instructions
          </p>
        </div>

        <form onSubmit={formSubmitHandler} className="form">
          <div className="mb-4">
            <label htmlFor="email" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
              Email Address
            </label>
            <div className="relative flex items-center">
              <input
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                type="email"
                id="email"
                placeholder="Enter your registered email"
                className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] pr-[46px]"
              />
            </div>
          </div>

          <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 w-full mt-1">
            <i className="bi bi-send"></i> Send Reset Link
          </button>
        </form>

        <div className="mt-5 text-center text-[14px] text-muted">
          Remember your password? <Link to="/login" className="font-semibold text-accent hover:underline">Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
