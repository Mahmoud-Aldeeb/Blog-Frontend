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
    <div className="form-wrapper main-content">
      <div className="form-container">
        <div className="form-header">
          <div className="form-brand">
            <div className="brand-icon">B</div>
            <div className="brand-text">
              <h1>Blog</h1>
              <p>Notes from real projects</p>
            </div>
          </div>
          <h2 className="form-title">Create your account</h2>
          <p className="form-subtitle">Free. It takes a minute.</p>
        </div>

        <form onSubmit={formSubmitHandler} className="form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username
            </label>
            <div className="form-input-wrapper">
              <div className="form-input-icon">
                <i className="bi bi-person"></i>
              </div>
              <input
                onChange={(e) => setUsername(e.target.value)}
                value={username}
                type="text"
                id="username"
                placeholder="Enter your username"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <div className="form-input-wrapper">
              <div className="form-input-icon">
                <i className="bi bi-envelope"></i>
              </div>
              <input
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                type="email"
                id="email"
                placeholder="Enter your email"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="form-input-wrapper">
              <div className="form-input-icon">
                <i className="bi bi-lock"></i>
              </div>
              <input
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Create a strong password"
                className="form-input"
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

          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password
            </label>
            <div className="form-input-wrapper">
              <div className="form-input-icon">
                <i className="bi bi-lock"></i>
              </div>
              <input
                onChange={(e) => setConfirmPassword(e.target.value)}
                value={confirmPassword}
                type={showPassword ? "text" : "password"}
                id="confirmPassword"
                placeholder="Confirm your password"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <div
              className="remember-me"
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

          <button type="submit" className="form-btn">
            Create account
          </button>

          <div className="form-divider">
            <span>Or sign up with</span>
          </div>

          {/* <div className="social-login">
            <button type="button" className="social-btn google">
              <i className="bi bi-google"></i> Google
            </button>
            <button type="button" className="social-btn github">
              <i className="bi bi-github"></i> GitHub
            </button>
          </div> */}
        </form>
        <div className="social-login">
          {isGoogleSDKLoaded ? (
            <GoogleLoginButton
              mode="signup"
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
            />
          ) : (
            <div className="google-loading-placeholder">
              <i className="bi bi-arrow-repeat"></i>
              Loading Google authentication...
            </div>
          )}
        </div>

        <p className="form-note">
          Your email is only used to verify the account. It is never shown on
          your profile or on your posts.
        </p>

        <div className="form-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
