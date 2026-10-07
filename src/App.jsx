import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import CustomerLayout from "./layouts/CustomerLayout";
import OrganizerLayout from "./layouts/OrganizerLayout";
import AdminLayout from "./layouts/AdminLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Discover from "./pages/customer/Discover";
import EventDetails from "./pages/customer/EventDetails";
import SeatSelection from "./pages/customer/SeatSelection";
import BookingSummary from "./pages/customer/BookingSummary";
import PaymentSuccess from "./pages/customer/PaymentSuccess";
import PaymentCancel from "./pages/customer/PaymentCancel";
import MyBookings from "./pages/customer/MyBookings";
import OrganizerDashboard from "./pages/organizer/OrganizerDashboard";
import Events from "./pages/organizer/Events";
import CreateEvent from "./pages/organizer/CreateEvent";
import Venues from "./pages/organizer/Venues";
import SeatManagement from "./pages/organizer/SeatManagement";
import CategoryRequests from "./pages/organizer/CategoryRequests";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Categories from "./pages/admin/Categories";
import CategoryRequestsAdmin from "./pages/admin/CategoryRequests";
import OrganizerRequests from "./pages/admin/OrganizerRequests";
import VerifyEmail from "./pages/auth/VerifyEmail";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Settings from "./pages/customer/Settings";
import BecomeOrganizer from "./pages/customer/BecomeOrganizer";
import AdminVenues from "./pages/admin/AdminVenue";
import AdminEvents from "./pages/admin/AdminEvents";

const App = () => {
  return (
    <Routes>
      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/VerifyEmail/:token" element={<VerifyEmail />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Customer */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Discover />} />
        <Route path="/events/:eventId" element={<EventDetails />} />
        <Route
          path="/events/:eventId/seats"
          element={
            <ProtectedRoute>
              <SeatSelection />
            </ProtectedRoute>
          }
        />

        <Route
          path="/bookings/:eventId/booking-summary"
          element={
            <ProtectedRoute>
              <BookingSummary />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment/success"
          element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment/cancel"
          element={
            <ProtectedRoute>
              <PaymentCancel />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path="/settings"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <Settings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/become-organizer"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <BecomeOrganizer />
          </ProtectedRoute>
        }
      />

      {/* Organizer */}
      <Route
        path="/organizer"
        element={
          <ProtectedRoute allowedRoles={["Organizer"]}>
            <OrganizerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OrganizerDashboard />} />
        <Route path="/organizer/events" element={<Events />} />
        <Route path="/organizer/events/create" element={<CreateEvent />} />
        <Route path="events/:eventId/edit" element={<CreateEvent />} />
        <Route path="/organizer/venues" element={<Venues />} />
        <Route
          path="/organizer/events/:eventId/seats"
          element={<SeatManagement />}
        />
        <Route
          path="/organizer/category-requests"
          element={<CategoryRequests />}
        />
      </Route>

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="/admin/categories" element={<Categories />} />
        <Route
          path="/admin/category-requests"
          element={<CategoryRequestsAdmin />}
        />
        <Route
          path="/admin/organizer-requests"
          element={<OrganizerRequests />}
        />
        <Route path="venues" element={<AdminVenues />} />
        <Route path="events" element={<AdminEvents />} />
      </Route>
    </Routes>
  );
};

export default App;
