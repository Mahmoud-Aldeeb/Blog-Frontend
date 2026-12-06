import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="mt-[72px] border-t border-line pt-7 pb-10 max-[820px]:mt-12 max-[820px]:mb-[68px] max-[820px]:pt-[22px] max-[820px]:pb-6">
      <div className="mx-auto flex max-w-wide flex-wrap items-center justify-between gap-4 px-6 text-[13px] text-muted max-[820px]:flex-col max-[820px]:items-start max-[820px]:gap-[10px] max-[820px]:px-4">
        <span>Blog &copy; 2026</span>
        <div className="flex gap-[18px]">
          <Link to="/" className="hover:text-ink">
            Home
          </Link>
          <Link to="/posts" className="hover:text-ink">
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
