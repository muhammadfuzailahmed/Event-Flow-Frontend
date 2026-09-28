import { Outlet } from "react-router-dom";

const CustomerLayout = () => {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      {/* Customer Navbar will go here */}

      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default CustomerLayout;