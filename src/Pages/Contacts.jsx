import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { contactAPI, transactionAPI } from "../api/api";
import { money, getBalances } from "../utils/ledger";

function Contacts() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [contacts, setContacts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState(params.get("search") || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Navbar se naya search aaye to yahan bhi update ho jaye
  useEffect(() => setSearch(params.get("search") || ""), [params]);

  useEffect(() => {
    const load = async () => {
      try {
        const [c, t] = await Promise.all([contactAPI.getAll(), transactionAPI.getAll()]);
        setContacts(Array.isArray(c) ? c : []);
        setTransactions(Array.isArray(t) ? t : []);
      } catch (err) {
        setError(err.message || "Unable to load contacts");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const balances = useMemo(() => getBalances(transactions), [transactions]);

  const filtered = contacts.filter(
    (c) => c.name?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)
  );

  const openChat = (contact) => navigate("/dashboard", { state: { selectedContact: contact } });

  return (
    <div className="bg-[#111a30] text-white border border-slate-700 rounded-xl overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-700 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Contacts</h1>
          <p className="text-sm text-slate-400 mt-1">{contacts.length} saved contacts</p>
        </div>
        <button
          onClick={() => navigate("/add-contact")}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap"
        >
          + Add Contact
        </button>
      </div>

      <div className="p-4">
        <input
          type="text"
          placeholder="Search name or mobile number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-96 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      <div className="px-2 sm:px-4 pb-4">
        {loading && <p className="text-center text-slate-400 p-8">Loading contacts...</p>}
        {error && <p className="text-center text-red-400 p-8">{error}</p>}

        {filtered.map((c) => {
          const bal = balances[c.id] || 0;
          const status = bal > 0 ? "To Receive" : bal < 0 ? "To Pay" : "Settled";
          const color = bal > 0 ? "text-green-400" : bal < 0 ? "text-red-400" : "text-slate-400";

          return (
            <div
              key={c.id}
              onClick={() => openChat(c)}
              className="flex items-center gap-4 p-3 sm:p-4 border-b border-slate-700 hover:bg-slate-800 cursor-pointer transition rounded-lg"
            >
              <div className="w-12 h-12 shrink-0 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xl font-bold">
                {c.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{c.name}</h3>
                <p className="text-sm text-slate-400 mt-1 truncate">{c.phone}</p>
              </div>

              <div className="text-right">
                <p className={`text-sm font-semibold ${color}`}>{money(Math.abs(bal))}</p>
                <p className={`text-xs ${color}`}>{status}</p>
              </div>
            </div>
          );
        })}

        {!loading && !error && filtered.length === 0 && (
          <p className="text-center text-slate-400 p-8">No contacts found.</p>
        )}
      </div>
    </div>
  );
}

export default Contacts;