
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI, contactAPI, transactionAPI } from "../api/api";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [contactCount, setContactCount] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // LOAD PROFILE DATA
  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const [u, c, t] = await Promise.all([
        authAPI.getCurrentUser(),
        contactAPI.getAll(),
        transactionAPI.getAll(),
      ]);

      setUser(u);
      setContactCount(Array.isArray(c) ? c.length : 0);
      setTransactionCount(Array.isArray(t) ? t.length : 0);

    } catch (err) {
      setError(err.message || "Unable to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await fetch("http://localhost:8080/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      localStorage.removeItem("user");
      sessionStorage.clear();
      navigate("/login", { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] text-slate-400">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          Loading profile...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto bg-[#111a30] border border-red-500/30 rounded-xl p-6 text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <button
          onClick={loadProfile}
          className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!user) return null;

  const initial = user.fullName?.charAt(0)?.toUpperCase() || "U";

  const details = [
    {
      label: "Full Name",
      value: user.fullName,
      icon: "👤",
    },
    {
      label: "Email Address",
      value: user.email,
      icon: "✉️",
    },
    {
      label: "Mobile Number",
      value: user.phone,
      icon: "📱",
    },
    {
      label: "User ID",
      value: user.id,
      icon: "🆔",
    },
    {
      label: "Account Created",
      value: user.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-IN")
        : null,
      icon: "📅",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-white pb-10">

      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            My Profile
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your account and personal information.
          </p>
        </div>

        <button
          onClick={loadProfile}
          className="bg-slate-800 border border-slate-700 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm transition"
        >
          ↻ Refresh Profile
        </button>
      </div>

      {/* PROFILE CARD */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-900/60 to-[#111a30] border border-blue-500/20 rounded-2xl p-6 sm:p-8">

        <div className="absolute -right-10 -top-16 w-52 h-52 bg-blue-500/10 rounded-full blur-2xl"></div>

        <div className="relative flex flex-col sm:flex-row items-center sm:items-center gap-5">

          <div className="w-24 h-24 rounded-full bg-blue-600 border-4 border-blue-400/30 flex items-center justify-center text-4xl font-bold shadow-xl shrink-0">
            {initial}
          </div>

          <div className="text-center sm:text-left min-w-0 flex-1">
            <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2">
              <h2 className="text-2xl font-bold">
                {user.fullName || "User"}
              </h2>

              <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/20 px-3 py-1 rounded-full">
                ● Active Account
              </span>
            </div>

            <p className="text-slate-300 mt-2 break-all">
              {user.email || "Email not available"}
            </p>

            <p className="text-slate-400 text-sm mt-1">
              Borrow & Lend Tracker Member
            </p>
          </div>

        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-2 gap-4">

        <div className="bg-[#111a30] border border-slate-700 rounded-xl p-5 hover:border-blue-500/50 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Contacts</p>
              <h3 className="text-3xl font-bold text-blue-400 mt-2">
                {contactCount}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-2xl">
              👥
            </div>
          </div>
        </div>

        <div className="bg-[#111a30] border border-slate-700 rounded-xl p-5 hover:border-purple-500/50 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Transactions</p>
              <h3 className="text-3xl font-bold text-purple-400 mt-2">
                {transactionCount}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-2xl">
              💰
            </div>
          </div>
        </div>

      </div>

      {/* PERSONAL INFORMATION */}
      <div className="bg-[#111a30] border border-slate-700 rounded-2xl overflow-hidden">

        <div className="p-5 border-b border-slate-700">
          <h3 className="text-lg font-bold">
            Personal Information
          </h3>
          <p className="text-slate-400 text-sm mt-1">
            Your registered account details
          </p>
        </div>

        <div className="divide-y divide-slate-700">

          {details.map((item) => (
            <div
              key={item.label}
              className="p-4 sm:px-6 flex items-center gap-4 hover:bg-slate-800/40 transition"
            >
              <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-lg shrink-0">
                {item.icon}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-slate-400 text-xs">
                  {item.label}
                </p>
                <p className="text-white text-sm font-medium mt-1 break-all">
                  {item.value || "Not available"}
                </p>
              </div>
            </div>
          ))}

        </div>
      </div>

      {/* ACCOUNT SECURITY */}
      <div className="bg-[#111a30] border border-slate-700 rounded-2xl p-5 sm:p-6">

        <h3 className="text-lg font-bold mb-4">
          Account & Security
        </h3>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
            🔒
          </div>

          <div>
            <p className="text-sm font-medium">Login Session</p>
            <p className="text-xs text-slate-400 mt-1">
              You are currently logged in.
            </p>
          </div>

          <span className="ml-auto text-xs text-green-400 bg-green-500/10 px-3 py-1 rounded-full">
            Active
          </span>
        </div>

      </div>

      {/* LOGOUT BUTTON */}
      <button
        onClick={() => setShowLogout(true)}
        className="w-full flex items-center justify-center gap-2 border border-red-500/40 bg-red-500/5 text-red-400 py-3.5 rounded-xl font-semibold hover:bg-red-500/10 transition"
      >
        <span>↪</span>
        Logout from Account
      </button>

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogout && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">

          <div className="w-full max-w-sm bg-[#111a30] border border-slate-700 rounded-2xl p-6 shadow-2xl">

            <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
              🚪
            </div>

            <h3 className="text-xl font-bold text-center">
              Confirm Logout
            </h3>

            <p className="text-slate-400 text-sm text-center mt-2">
              Are you sure you want to logout from your account?
            </p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowLogout(false)}
                disabled={loggingOut}
                className="flex-1 bg-slate-700 hover:bg-slate-600 py-3 rounded-lg text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 py-3 rounded-lg text-sm font-semibold"
              >
                {loggingOut ? "Logging out..." : "Yes, Logout"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Profile;
