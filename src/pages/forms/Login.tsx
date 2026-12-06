import "./form.css";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useDispatch } from "react-redux";
import { loginUser } from "../../redux/apiCalls/authApiCall";
import { loadGoogleSDK } from "../../config/googleConfig";
import GoogleLoginButton from "../../components/GoogleLoginButton";
import type { AppDispatch } from "../../types";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleSDKLoaded, setIsGoogleSDKLoaded] = useState(false);

  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const initGoogle = async () => {
      try {
        await loadGoogleSDK();
        setIsGoogleSDKLoaded(true);
      } catch (error) {
        console.error("Error loading Google SDK:", error);
      }
    };

    initGoogle();
  }, []);

  // From Submit Handler
  const formSubmitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (email.trim() === "") return toast.error("Email is required");
    if (password.trim() === "") return toast.error("Password is required");

    dispatch(loginUser({ email, password }));
  };

  const handleGoogleSuccess = (userData: unknown) => {
    console.log("Google login successful:", userData);
    // يمكنك إضافة أي منطق إضافي هنا
  };
  const handleGoogleError = (error: string) => {
    toast.error(error);
  };

  return (
    <div className="flex min-h-[calc(100vh_-_68px)] items-center justify-center px-6 pt-12 pb-[72px] max-[820px]:min-h-[auto] max-[820px]:px-4 max-[820px]:pt-5 max-[820px]:pb-10">
      <div className="w-full max-w-[430px] rounded-lg border border-solid border-line bg-surface p-8 shadow-sm max-[820px]:p-[22px]">
        <div className="mb-[22px]">
          <div className="mb-5 flex items-center gap-[10px]">
            <div className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-accent text-[15px] text-white">B</div>
            <div>
              <h1 className="text-[17px] font-bold tracking-[-0.02em]">Blog</h1>
              <p className="text-[12.5px] text-muted">Notes from real projects</p>
            </div>
          </div>
          <h2 className="mb-[6px] text-[28px] font-bold tracking-[-0.03em] max-[820px]:text-[24px]">Welcome back</h2>
          <p className="text-[15px] text-muted">
            Sign in to like posts, reply and publish your own.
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
                placeholder="Enter your email"
                className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] pr-[46px]"
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Enter your password"
                className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] pr-[46px]"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                <i className={`bi bi-eye${showPassword ? "" : "-slash"}`}></i>
              </button>
            </div>
          </div>

          <div className="mt-1 mb-5 flex items-center justify-between gap-3 text-[14px]">
            <div
              className="inline-flex cursor-pointer items-center gap-[9px] text-[14px] text-body"
              onClick={() => setRememberMe(!rememberMe)}
            >
              <div
                className={`remember-checkbox ${rememberMe ? "checked" : ""}`}
              ></div>
              <span>Remember me</span>
            </div>
            <Link to="/forgot-password" className="font-semibold text-accent hover:underline">
              Forgot Password?
            </Link>
          </div>

          <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 w-full mt-1">
            Sign in
          </button>
        </form>
        <div className="mt-4">
          {isGoogleSDKLoaded ? (
            <GoogleLoginButton
              mode="login"
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
            />
          ) : (
            <div className="flex h-11 items-center justify-center gap-2 rounded-pill border border-dashed border-solid border-line text-[13.5px] text-muted">
              <i className="bi bi-arrow-repeat"></i>
              Loading Google authentication...
            </div>
          )}
        </div>

        <div className="mt-5 text-center text-[14px] text-muted">
          Don't have an account? <Link to="/register" className="font-semibold text-accent hover:underline">Create an account</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
