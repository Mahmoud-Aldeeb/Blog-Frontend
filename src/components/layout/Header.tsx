import { useState, useEffect } from "react";
import "./header.css";
import { Link, useLocation } from "react-router-dom";
import HeaderRight from "./HeaderRight";
import Navbar from "./Navbar";
import Tabbar from "./Tabbar";

const Header = () => {
  const [toggle, setToggle] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const path: string = location.pathname;

  // Sign-in screens are a single focused task: no nav, no tab bar.
  const isAuthScreen =
    ["/login", "/register", "/forgot-password"].includes(path) ||
    path.startsWith("/reset-password") ||
    path.includes("/verify/");

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    setIsLoggedIn(!!token);
  }, [path]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setToggle(false);
  }, [location]);

  if (isAuthScreen) return null;

  return (
    <>
      <header className={`header ${scrolled ? "header-scrolled" : ""}`}>
        <div className="header-inner">
          <div className="header-left">
            <Link to="/" className="header-logo" aria-label="Blog home">
              <span className="logo-mark">B</span>
              <span className="logo-word">Blog</span>
            </Link>

            <button
              type="button"
              className="header-menu"
              aria-label="Menu"
              aria-expanded={toggle}
              onClick={() => setToggle(!toggle)}
            >
              <div className={`menu-icon ${toggle ? "open" : ""}`}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </button>
          </div>

          <Navbar
            toggle={toggle}
            setToggle={setToggle}
            isLoggedIn={isLoggedIn}
            setIsLoggedIn={setIsLoggedIn}
          />

          <HeaderRight />
        </div>
      </header>
      <Tabbar />
    </>
  );
};

export default Header;
