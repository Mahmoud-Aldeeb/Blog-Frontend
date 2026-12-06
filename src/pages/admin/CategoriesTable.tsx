import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import swal from "sweetalert";
import AdminSidebar from "./AdminSidebar";
import AddCategoryForm from "./AddCategoryForm";
import "./admin-table.css";
import { useSelector, useDispatch } from "react-redux";
import {
  deleteCategory,
  fetchCategory,
} from "../../redux/apiCalls/categoryApiCall";
import type { AppDispatch, RootState } from "../../types";

const CategoriesTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { categories } = useSelector(
    (state: RootState) => state.category
  );
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setLoading(true);
    dispatch(fetchCategory());
    setLoading(false);
  }, [dispatch]);

  const filteredCategories = categories.filter((category) =>
    category.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const deleteCategoryHandler = (id: string) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this category and all its posts!",
      icon: "warning",
      buttons: true as unknown as (string | boolean)[],
      dangerMode: true,
    }).then((willDelete) => {
      if (willDelete) {
        dispatch(deleteCategory(id));
      }
    });
  };

  const toggleAddForm = () => {
    setShowAddForm(!showAddForm);
  };

  const handleCategoryAdded = () => {
    setShowAddForm(false);
    toast.success("Category added successfully!");
  };

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4 max-[820px]:flex-col max-[820px]:items-start">
          <div className="header-content">
            <h1 className="inline-flex items-center gap-2 text-[24px] tracking-[-0.03em]">
              <i className="bi bi-tags"></i>
              Categories Management
            </h1>
            <p className="mt-[3px] text-[14px] text-muted">
              Manage and organize post categories
            </p>
          </div>
          <div className="header-actions">
            <button className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 h-10 px-[18px] text-[14px]" onClick={toggleAddForm}>
              <i className="bi bi-plus-circle"></i>
              {showAddForm ? "Cancel" : "New Category"}
            </button>
          </div>
        </div>

        {showAddForm && (
          <AddCategoryForm
            onCategoryAdded={handleCategoryAdded}
            onClose={() => setShowAddForm(false)}
          />
        )}

        {/* Search and Stats */}
        <div className="mb-[14px] flex flex-wrap items-center gap-[10px]">
          <div className="relative flex items-center max-[820px]:w-full">
            <i className="bi bi-search pointer-events-none absolute left-[13px] text-[13px] text-muted"></i>
            <input
              type="text"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-[40px] w-[280px] max-[820px]:w-full rounded-sm border border-solid border-line bg-surface py-3 pl-[36px] pr-[14px] text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
            />
          </div>
          <div className="mb-4 flex flex-wrap gap-[10px]">
            <div className="inline-flex h-8 items-center gap-[7px] rounded-pill border border-solid border-line bg-surface px-[13px] text-[13px] text-body">
              <i className="bi bi-tags"></i>
              <span>Total: {categories.length}</span>
            </div>
            <div className="inline-flex h-8 items-center gap-[7px] rounded-pill border border-solid border-line bg-surface px-[13px] text-[13px] text-body">
              <i className="bi bi-filter-circle"></i>
              <span>Showing: {filteredCategories.length} categories</span>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-solid border-line bg-surface">
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading categories...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-tags"></i>
              <h3>No categories found</h3>
              <p>Try adjusting your search or create a new category</p>
              {!showAddForm && (
                <button className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50" onClick={toggleAddForm}>
                  <i className="bi bi-plus-circle"></i>
                  Create New Category
                </button>
              )}
            </div>
          ) : (
            <>
              <table className="admin-table w-full min-w-[760px] border-collapse">
                <thead>
                  <tr>
                    <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">#</th>
                    <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Category</th>
                    <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Created</th>
                    <th className="whitespace-nowrap border-b border-solid border-line bg-paper px-4 py-3 text-left text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted">Actions</th>
                  </tr>
                </thead>
                <tbody className="[&>tr:last-child>td]:border-b-0 [&>tr:hover]:bg-[#fcfaf6]">
                  {filteredCategories.map((category, index) => (
                    <tr key={category.id || category._id}>
                      {/* كولوم الكاونت */}
                      <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                        <span className="font-display text-[15px] font-bold text-ink">{index + 1}</span>
                      </td>

                      {/* كولوم الكاتيجوري */}
                      <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                        <div className="flex min-w-0 items-center gap-[10px]">
                          <div className="flex items-center gap-2">
                            <h4 className="font-ui text-[14px] font-semibold tracking-normal text-ink">
                              {category?.title?.length > 40
                                ? `${category?.title.substring(0, 40)}...`
                                : category?.title}
                            </h4>
                          </div>
                        </div>
                      </td>

                      {/* كولوم التاريخ */}
                      <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                        <div className="flex min-w-0 items-center gap-[10px]">
                          <div className="flex min-w-0 flex-col max-[820px]:flex-row max-[820px]:items-center max-[820px]:gap-[6px]">
                            <i className="bi bi-calendar"></i>
                            <span>
                              {category?.createdAt
                                ? new Date(
                                    category.createdAt
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  })
                                : "N/A"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* كولوم الأكشنز */}
                      <td className="border-b border-solid border-line-soft px-4 py-[13px] align-middle text-[14px] text-body">
                        <div className="flex items-center gap-[6px]">
                          <Link
                            to={`/posts?category=${encodeURIComponent(category.title)}`}
                            className="inline-flex items-center justify-center gap-2 h-[30px] px-[11px] rounded-pill border border-solid border-line bg-surface text-[12.5px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
                            title="View Category"
                          >
                            <i className="bi bi-eye"></i>
                            View
                          </Link>
                          <button
                            className="inline-flex items-center gap-[7px] h-[30px] px-[11px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[12.5px] font-semibold text-danger hover:bg-[#fbeae8]"
                            onClick={() =>
                              deleteCategoryHandler(
                                category._id || category.id || ""
                              )
                            }
                            title="Delete Category"
                          >
                            <i className="bi bi-trash"></i>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-solid border-line px-4 py-3 text-[13px] text-muted">
                <div className="showing-info">
                  <i className="bi bi-info-circle"></i>
                  Showing all {filteredCategories.length} categories
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoriesTable;
