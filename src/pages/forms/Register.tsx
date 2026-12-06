import "./form.css";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../../redux/apiCalls/authApiCall";
import swal from "sweetalert";
import { loadGoogleSDK } from "../../config/googleConfig";
import GoogleLoginButton from "../../components/GoogleLoginButton";
import type { AppDispatch, RootState } from "../../types";

const Register = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { registerMessage } = useSelector((state: RootState) => state.auth);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isGoogleSDKLoaded, setIsGoogleSDKLoaded] = useState(false);
  const navigate = useNavigate();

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
    if (username.trim() === "") return toast.error("Username is required");
    if (email.trim() === "") return toast.error("Email is required");
    if (password.trim() === "") return toast.error("Password is required");
    if (password !== confirmPassword)
      return toast.error("Passwords don't match");
    if (!termsAccepted)
      return toast.error("Please accept the terms and conditions");
    dispatch(registerUser({ username, email, password }));
    if (registerMessage) {
      swal({
        title: JSON.stringify(registerMessage),
        icon: "success" as const,
      }).then((isOk) => {
        if (isOk) {
          navigate("/login");
        }
      });
    }
  };

  const handleGoogleSuccess = (userData: unknown) => {
    console.log("Google registration successful:", userData);
    // توجيه المستخدم مباشرة للداشبورد
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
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
          <h2 className="mb-[6px] text-[28px] font-bold tracking-[-0.03em] max-[820px]:text-[24px]">Create your account</h2>
          <p className="text-[15px] text-muted">Free. It takes a minute.</p>
        </div>

        <form onSubmit={formSubmitHandler} className="form">
          <div className="mb-4">
            <label htmlFor="username" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
              Username
            </label>
            <div className="relative flex items-center">
              <input
                onChange={(e) => setUsername(e.target.value)}
                value={username}
                type="text"
                id="username"
                placeholder="Enter your username"
                className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] pr-[46px]"
              />
            </div>
          </div>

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
                placeholder="Create a strong password"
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

          <div className="mb-4">
            <label htmlFor="confirmPassword" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <input
                onChange={(e) => setConfirmPassword(e.target.value)}
                value={confirmPassword}
                type={showPassword ? "text" : "password"}
                id="confirmPassword"
                placeholder="Confirm your password"
                className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] pr-[46px]"
              />
            </div>
          </div>

          <div className="mb-4">
            <div
              className="inline-flex cursor-pointer items-center gap-[9px] text-[14px] text-body"
              onClick={() => setTermsAccepted(!termsAccepted)}
            >
              <div
                className={`remember-checkbox ${
                  termsAccepted ? "checked" : ""
                }`}
              ></div>
              <span>
                I agree to the <Link to="/terms">Terms &amp; Conditions</Link>{" "}
                and <Link to="/privacy">Privacy Policy</Link>
              </span>
            </div>
          </div>

          <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 w-full mt-1">
            Create account
          </button>

          <div className="form-divider">
            <span>Or continue with</span>
          </div>

          {/* <div className="mt-4">
            <button type="button" className="social-btn google">
              <i className="bi bi-google"></i> Google
            </button>
            <button type="button" className="social-btn github">
              <i className="bi bi-github"></i> GitHub
            </button>
          </div> */}
        </form>
        <div className="mt-4">
          {isGoogleSDKLoaded ? (
            <GoogleLoginButton
              mode="signup"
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

        <p className="form-note">
          Your email is only used to verify the account. It is never shown on
          your profile or on your posts.
        </p>

        <div className="mt-5 text-center text-[14px] text-muted">
          Already have an account? <Link to="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
