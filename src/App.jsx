import { useEffect, useState } from "react";
import "./App.css";
import { Route, Routes } from "react-router-dom";
import Discover from "./pages/customer/Discover";
import EventDetails from "./pages/customer/EventDetails";
import SeatSelection from "./pages/customer/SeatSelection";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Discover />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/events/:eventId" element={<EventDetails />} />
      <Route path="/events/:eventId/seats" element={<SeatSelection />} />
    </Routes>
  );
}

export default App;
