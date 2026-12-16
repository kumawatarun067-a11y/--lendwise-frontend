import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { authAPI } from "../api/api";

const Navbar = ({ onMenuClick }) => {
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  // GET LOGGED-IN USER
  useEffect(() => {
    authAPI
      .getCurrentUser()
      .then(setUser)
      .catch((err) => console.error("Failed to fetch user:", err.message));
  }, []);

  // SYNC SEARCH WITH URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get("search") || "");
  }, [location.search]);

  // LIVE SEARCH
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    navigate(`/dashboard?search=${encodeURIComponent(value)}`, {
      replace: true,
    });
  };

  return (
    <header
      className="
      h-16 w-full
      bg-slate-800
      border-b border-slate-700
      px-2 sm:px-4 lg:px-6
      flex items-center
      gap-2 sm:gap-3
      sticky top-0 z-30
    "
    >
      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        onClick={onMenuClick}
        className="
          lg:hidden
          shrink-0
          text-2xl
          text-slate-300
          hover:text-white
          px-2 py-1
          rounded-lg
          hover:bg-slate-700
          transition
        "
        aria-label="Open sidebar"
      >
        ☰
      </button>

      {/* SEARCH BAR */}
      <div
        className="
        flex-1 min-w-0
        max-w-[220px]
        sm:max-w-sm
        lg:max-w-md
        xl:max-w-lg
      "
      >
        <input
          type="text"
          placeholder="Search contacts..."
          value={search}
          onChange={handleSearchChange}
          className="
            w-full
            bg-slate-900
            border border-slate-700
            rounded-lg
            px-2 sm:px-4
            py-2.5
            text-xs sm:text-sm
            text-white
            outline-none
            focus:border-blue-500
            placeholder:text-slate-500
          "
        />
      </div>

      {/* RIGHT SIDE */}
      <div
        className="
        ml-auto
        flex items-center
        gap-2 sm:gap-3 lg:gap-5
        shrink-0
      "
      >
        {/* ADD CONTACT */}
        <button
          type="button"
          onClick={() => navigate("/add-contact")}
          className="
            bg-blue-600
            hover:bg-blue-700
            px-3 sm:px-4
            py-2
            rounded-lg
            text-sm
            font-semibold
            text-white
            transition
            whitespace-nowrap
          "
        >
          <span className="sm:hidden text-lg">+</span>
          <span className="hidden sm:inline">+ Add Contact</span>
        </button>

        {/* USER PROFILE */}
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="
            flex items-center
            gap-2 sm:gap-3
            sm:border-l
            sm:border-slate-600
            sm:pl-3 lg:pl-5
          "
        >
          <div
            className="
            w-9 h-9
            sm:w-10 sm:h-10
            rounded-full
            bg-blue-600
            flex items-center
            justify-center
            text-white
            font-bold
            text-base sm:text-lg
            shrink-0
          "
          >
            {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <p
            className="
            hidden md:block
            text-sm
            font-semibold
            text-white
            max-w-[120px]
            lg:max-w-[160px]
            truncate
          "
          >
            {user?.fullName || "Loading..."}
          </p>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
