import { useState, useEffect } from "react";
import "./header.css";
import { Link, useLocation } from "react-router-dom";
import HeaderRight from "./HeaderRight";
import Navbar from "./Navbar";
import Tabbar from "./Tabbar";

const menuBar =
  "absolute left-0 h-[2px] w-full rounded-[2px] bg-ink transition-[transform,opacity] duration-[180ms] ease-in-out";

const Header = () => {
  const [toggle, setToggle] = useState(false);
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
    setToggle(false);
  }, [location]);

  if (isAuthScreen) return null;

  return (
    <>
      <header className="sticky top-0 z-[60] flex h-[68px] items-center border-b border-line bg-[rgba(250,248,244,0.94)] backdrop-blur-[8px] backdrop-saturate-[1.4] max-[820px]:h-14">
        <div className="mx-auto flex w-full max-w-wide items-center gap-7 px-6 max-[820px]:gap-2 max-[820px]:px-3">
          <div className="flex flex-none items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-[10px] max-[820px]:mr-auto max-[820px]:gap-2"
              aria-label="Blog home"
            >
              <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-accent font-display text-[16px] font-extrabold tracking-normal text-white max-[820px]:h-[26px] max-[820px]:w-[26px] max-[820px]:rounded-[8px] max-[820px]:text-[14px]">
                B
              </span>
              <span className="font-display text-[20px] font-bold tracking-[-0.02em] text-ink max-[820px]:text-[17px]">
                Blog
              </span>
            </Link>

            <button
              type="button"
              className="hidden h-10 w-10 items-center justify-center rounded-pill border-0 bg-transparent p-0 text-[20px] text-ink max-[820px]:flex max-[820px]:h-9 max-[820px]:w-9"
              aria-label="Menu"
              aria-expanded={toggle}
              onClick={() => setToggle(!toggle)}
            >
              <div className="relative h-[14px] w-5">
                <span
                  className={`${menuBar} top-0 ${
                    toggle ? "translate-y-[6px] rotate-45" : ""
                  }`}
                ></span>
                <span
                  className={`${menuBar} top-[6px] ${toggle ? "opacity-0" : ""}`}
                ></span>
                <span
                  className={`${menuBar} top-[12px] ${
                    toggle ? "-translate-y-[6px] -rotate-45" : ""
                  }`}
                ></span>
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
