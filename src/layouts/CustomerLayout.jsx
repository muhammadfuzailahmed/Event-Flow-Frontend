import { Outlet } from "react-router-dom";
import CustomerNavbar from "../pages/customer/CustomerNavbar";

const CustomerLayout = () => {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <CustomerNavbar />

      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default CustomerLayout;