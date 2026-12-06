import "./admin.css";
import AdminOverview from "./AdminOverview";
import AdminSidebar from "./AdminSidebar";

const AdminLayout = () => {
  return (
    <div className="pt-6 pb-10">
      <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 px-6 max-[980px]:grid-cols-1 max-[820px]:px-4">
        <AdminSidebar />
        <AdminOverview />
      </div>
    </div>
  );
};

export default AdminLayout;
