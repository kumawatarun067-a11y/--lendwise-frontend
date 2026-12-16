import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { contactAPI, transactionAPI } from "../api/api";
import { TYPES, money, getDate, getContactId } from "../utils/ledger";

const FILTERS = ["ALL", "LENT", "BORROWED", "RECEIVED", "PAID"];

function Transactions() {
  const navigate = useNavigate();

  const [contacts, setContacts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [c, t] = await Promise.all([contactAPI.getAll(), transactionAPI.getAll()]);
        setContacts(Array.isArray(c) ? c : []);
        setTransactions(Array.isArray(t) ? t : []);
      } catch (err) {
        setError(err.message || "Unable to load transactions");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const findContact = (t) => contacts.find((c) => c.id === getContactId(t));

  const list = transactions
    .filter((t) => filter === "ALL" || t.type === filter)
    .filter((t) => {
      const text = `${findContact(t)?.name || ""} ${t.note || ""}`.toLowerCase();
      return text.includes(search.toLowerCase());
    })
    .sort((a, b) => new Date(getDate(b)) - new Date(getDate(a)));

  return (
    <div className="bg-[#111a30] text-white border border-slate-700 rounded-xl overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-700">
        <h1 className="text-xl sm:text-2xl font-bold">Transactions</h1>
        <p className="text-sm text-slate-400 mt-1">{list.length} records</p>
      </div>

      <div className="p-4 space-y-3">
        <input
          type="text"
          placeholder="Search by name or note..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-96 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
        />

        {/* Filter buttons: mobile par scroll hote hain */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap border transition ${
                filter === f
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "border-slate-600 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {f === "ALL" ? "All" : TYPES[f].label.replace("You ", "").replace(" Money", "")}
            </button>
          ))}
        </div>
      </div>

      <div className="px-2 sm:px-4 pb-4">
        {loading && <p className="text-center text-slate-400 p-8">Loading transactions...</p>}
        {error && <p className="text-center text-red-400 p-8">{error}</p>}

        {list.map((t) => {
          const contact = findContact(t);
          return (
            <div
              key={t.id}
              onClick={() => contact && navigate("/dashboard", { state: { selectedContact: contact } })}
              className="flex items-center gap-3 p-3 sm:p-4 border-b border-slate-700 hover:bg-slate-800 cursor-pointer rounded-lg transition"
            >
              <div className="w-11 h-11 shrink-0 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                {contact?.name?.charAt(0)?.toUpperCase() || "?"}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{contact?.name || "Unknown contact"}</p>
                <p className={`text-xs ${TYPES[t.type]?.color}`}>{TYPES[t.type]?.label || t.type}</p>
                <p className="text-xs text-slate-400 truncate">
                  {getDate(t)}
                  {t.note && ` · ${t.note}`}
                </p>
              </div>

              <p className={`font-bold ${TYPES[t.type]?.color}`}>{money(t.amount)}</p>
            </div>
          );
        })}

        {!loading && !error && list.length === 0 && (
          <p className="text-center text-slate-400 p-8">No transactions found.</p>
        )}
      </div>
    </div>
  );
}

export default Transactions;