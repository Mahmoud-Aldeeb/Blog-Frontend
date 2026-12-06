import { Link, useLocation } from "react-router-dom";
import SubscribeForm from "../newsletter/SubscribeForm";

const Footer = () => {
  const path = useLocation().pathname;
  // Same screens where the header and tab bar are hidden.
  const isAuthScreen =
    ["/login", "/register", "/forgot-password"].includes(path) ||
    path.startsWith("/reset-password") ||
    path.includes("/verify/");

  return (
    <footer className={`mt-[72px] border-t border-line pt-7 pb-10 max-[820px]:mt-12 ${isAuthScreen ? "" : "max-[820px]:mb-[68px]"} max-[820px]:pt-[22px] max-[820px]:pb-6`}>
      {!isAuthScreen && (
        <div className="mx-auto max-w-wide px-6 max-[820px]:px-4">
          <SubscribeForm />
        </div>
      )}
      <div className="mx-auto flex max-w-wide flex-wrap items-center justify-between gap-4 px-6 text-[13px] text-muted max-[820px]:flex-col max-[820px]:items-start max-[820px]:gap-[10px] max-[820px]:px-4">
        <span>Blog &copy; 2026</span>
        <div className={`flex gap-[18px] ${isAuthScreen ? "" : "max-[820px]:hidden"}`}>
          <Link to="/" className="hover:text-ink">
            Posts
          </Link>
          <Link to="/posts/create-post" className="hover:text-ink">
            Write
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
