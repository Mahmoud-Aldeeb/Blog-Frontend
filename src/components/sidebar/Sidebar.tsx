import "./sidebar.css";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import { fetchCategory } from "../../redux/apiCalls/categoryApiCall";
import type { AppDispatch, RootState } from "../../types";

const Sidebar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { categories } = useSelector((state: RootState) => state.category);

  useEffect(() => {
    // Dispatch an action to fetch categories when the component mounts
    dispatch(fetchCategory());
  }, [dispatch]);
  return (
    <div className="rounded-lg border border-line bg-surface p-[18px]">
      <div className="sidebar-header">
        <h3 className="flex items-center gap-2 text-[15px] font-bold">
          <i className="bi bi-tags-fill text-[14px] text-accent"></i>
          Categories
        </h3>
        <div className="mt-[2px] text-[13px] text-muted">Browse posts by category</div>
      </div>

      <div className="categories-container">
        <ul className="flex flex-col gap-[2px]">
          {categories.map((category) => (
            <li key={category._id} className="category-item">
              <Link
                to={`/posts/categories/${category?.title}`}
                className="block rounded-sm px-[10px] py-[9px] hover:bg-chip"
              >
                <div className="flex items-center gap-[10px]">
                  <div className="text-[13px] text-muted">
                    <i className="bi bi-hash"></i>
                  </div>
                  <div className="category-details">
                    <span className="text-[14.5px] font-medium text-body">{category?.title}</span>
                    {/* <span className="category-count">
                      {category.count || 0} posts
                    </span> */}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
