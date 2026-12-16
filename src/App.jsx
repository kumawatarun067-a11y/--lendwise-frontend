import React, { useState } from "react";
import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Saidbar from "./Components/Saidbar";
import Navbar from "./Components/Navbar";
import Dashbord from "./Components/Dashbord";
import ProtectedRoute from "./Components/ProtectedRoute";

import { AuthProvider } from "./context/AuthContext";

import Contacts from "./Pages/Contacts";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import AddContact from "./Pages/AddContact";
import Transactions from "./Pages/Transactions";
import Reports from "./Pages/Reports";
import Profile from "./Pages/Profile";

function AppLayout() {
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  return (
    <div className="min-h-screen bg-slate-900">
      {!isAuthPage && (
        <Saidbar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}

      <div className={isAuthPage ? "min-h-screen" : "lg:ml-64 min-h-screen"}>
        {!isAuthPage && (
          <Navbar onMenuClick={() => setSidebarOpen((prev) => !prev)} />
        )}

        <main className={isAuthPage ? "" : "p-3 sm:p-4 lg:p-6"}>
          <Routes>
            {/* PUBLIC ROUTES */}

            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={<Dashbord />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            {/* PROTECTED ROUTES */}

            <Route
              path="/add-contact"
              element={
                <ProtectedRoute>
                  <AddContact />
                </ProtectedRoute>
              }
            />

            <Route
              path="/contacts"
              element={
                <ProtectedRoute>
                  <Contacts />
                </ProtectedRoute>
              }
            />

            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <Transactions />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* FALLBACK */}

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
