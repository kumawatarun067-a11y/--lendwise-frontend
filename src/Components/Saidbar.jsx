import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  ["/dashboard", "⌂", "Dashboard"],
  ["/contacts", "👥", "Contacts"],
  ["/transactions", "↔", "Transactions"],
  ["/reports", "📊", "Reports"],
  ["/profile", "⚙", "Profile"],
];

const Saidbar = ({ open, onClose }) => {
  const navigate = useNavigate();

  const { isLoggedIn, loading, logout } = useAuth();

  const handleLogin = () => {
    onClose?.();
    navigate("/login");
  };

  const handleLogout = async () => {
    try {
      await logout();

      onClose?.();

      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 p-3 rounded-lg transition font-medium ${
      isActive
        ? "bg-blue-600 text-white shadow-lg"
        : "text-slate-300 hover:bg-blue-700/30 hover:text-white"
    }`;

  const handleNavigation = () => {
    if (window.innerWidth < 1024) {
      onClose?.();
    }
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50
          w-64 max-w-[85vw] h-[100dvh]
          bg-[#111a30] text-white
          px-4 py-5 flex flex-col
          overflow-y-auto shadow-2xl
          transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* LOGO */}

        <div className="mb-8 px-2 flex items-start justify-between shrink-0">
          <div>
            <h1 className="text-2xl font-bold tracking-wide">LendWise</h1>

            <p className="text-sm text-blue-300">Smart Ledger</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden text-2xl text-slate-400 hover:text-white"
          >
            ×
          </button>
        </div>

        {/* NAVIGATION */}

        <nav className="space-y-2">
          {links.map(([to, icon, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              onClick={handleNavigation}
              className={navLinkClass}
            >
              <span className="text-xl w-6 text-center shrink-0">{icon}</span>

              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex-1 min-h-6" />

        {/* LOGIN / LOGOUT */}

        <div className="border-t border-slate-700 pt-4">
          {!loading && !isLoggedIn && (
            <button
              type="button"
              onClick={handleLogin}
              className="w-full flex items-center gap-4 p-3 rounded-xl text-green-400 font-semibold hover:bg-green-500/10 transition"
            >
              <span className="text-xl">⇥</span>
              <span>Login</span>
            </button>
          )}

          {!loading && isLoggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-4 p-3 rounded-xl text-red-400 font-semibold hover:bg-red-500/10 transition"
            >
              <span className="text-xl">⇥</span>
              <span>Logout</span>
            </button>
          )}
        </div>

        {/* INFORMATION CARD */}

        <div className="bg-gradient-to-br from-[#263f70] to-[#172747] rounded-xl p-3 border border-blue-900/50 mt-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-3xl">💰</div>

            <h3 className="font-bold text-white text-sm leading-5">
              Track Your Money Smartly!
            </h3>
          </div>

          <p className="text-xs text-blue-200 leading-5">
            Manage Borrowing, Lending & Payments.
          </p>
        </div>
      </aside>
    </>
  );
};

export default Saidbar;
