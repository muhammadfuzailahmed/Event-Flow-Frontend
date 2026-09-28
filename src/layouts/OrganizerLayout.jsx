import { Outlet } from "react-router-dom";

const OrganizerLayout = () => {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      {/* Organizer top navigation will go here */}

      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default OrganizerLayout;