import { Outlet } from "react-router-dom";

const AdminLayout = () => {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      {/* Compact admin navigation rail will go here */}

      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;