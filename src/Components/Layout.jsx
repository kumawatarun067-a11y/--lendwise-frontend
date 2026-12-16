import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Saidbar from "./Saidbar";
import Navbar from "./Navbar";

// Router mein: <Route element={<Layout />}> ... saare protected pages ... </Route>
const Layout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // page badalne par mobile menu band ho jaye
  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <div className="min-h-screen bg-[#0b1224] text-white">
      <Saidbar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="lg:ml-60">
        <Navbar onMenuClick={() => setMenuOpen(true)} />
        <main className="p-3 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
