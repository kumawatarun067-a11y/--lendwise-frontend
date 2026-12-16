import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { contactAPI, transactionAPI } from "../api/api";
import { money, getDate, getBalances, getTotals } from "../utils/ledger";

function Reports() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [c, t] = await Promise.all([contactAPI.getAll(), transactionAPI.getAll()]);
        setContacts(Array.isArray(c) ? c : []);
        setTransactions(Array.isArray(t) ? t : []);
      } catch (err) {
        setError(err.message || "Unable to load reports");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const balances = useMemo(() => getBalances(transactions), [transactions]);
  const { toReceive, toPay } = getTotals(balances);

  const sum = (type) =>
    transactions.filter((t) => t.type === type).reduce((a, t) => a + Number(t.amount), 0);

  // Pichhle 6 mahine ka lent vs borrowed
  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const inMonth = transactions.filter((t) => String(getDate(t)).startsWith(key));
      const total = (type) => inMonth.filter((t) => t.type === type).reduce((a, t) => a + Number(t.amount), 0);
      return { label: d.toLocaleString("en-IN", { month: "short" }), lent: total("LENT"), borrowed: total("BORROWED") };
    });
  }, [transactions]);

  const maxValue = Math.max(1, ...months.flatMap((m) => [m.lent, m.borrowed]));

  const pending = contacts
    .map((c) => ({ ...c, balance: balances[c.id] || 0 }))
    .filter((c) => c.balance !== 0)
    .sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance));

  const cards = [
    ["You will receive", money(toReceive), "text-green-400"],
    ["You will pay", money(toPay), "text-red-400"],
    ["Total lent", money(sum("LENT")), "text-white"],
    ["Total borrowed", money(sum("BORROWED")), "text-white"],
  ];

  if (loading) return <p className="text-center text-slate-400 p-8">Loading reports...</p>;
  if (error) return <p className="text-center text-red-400 p-8">{error}</p>;

  return (
    <div className="space-y-4 text-white">
      <h1 className="text-xl sm:text-2xl font-bold">Reports</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map(([label, value, color]) => (
          <div key={label} className="bg-[#111a30] border border-slate-700 rounded-xl p-4">
            <p className="text-xs sm:text-sm text-slate-400">{label}</p>
            <p className={`text-lg sm:text-2xl font-bold mt-1 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Monthly chart */}
        <div className="bg-[#111a30] border border-slate-700 rounded-xl p-4 sm:p-5">
          <h2 className="font-semibold mb-1">Last 6 months</h2>
          <div className="flex gap-4 text-xs text-slate-400 mb-4">
            <span><span className="inline-block w-3 h-3 rounded-sm bg-green-500 mr-1" />Lent</span>
            <span><span className="inline-block w-3 h-3 rounded-sm bg-red-500 mr-1" />Borrowed</span>
          </div>

          <div className="flex items-end justify-between gap-2 h-44">
            {months.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-2 h-full">
                <div className="flex items-end gap-1 flex-1 w-full justify-center">
                  <div className="w-1/3 max-w-[18px] bg-green-500 rounded-t" style={{ height: `${(m.lent / maxValue) * 100}%`, minHeight: m.lent ? 3 : 0 }} title={money(m.lent)} />
                  <div className="w-1/3 max-w-[18px] bg-red-500 rounded-t" style={{ height: `${(m.borrowed / maxValue) * 100}%`, minHeight: m.borrowed ? 3 : 0 }} title={money(m.borrowed)} />
                </div>
                <span className="text-xs text-slate-400">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending balances */}
        <div className="bg-[#111a30] border border-slate-700 rounded-xl p-4 sm:p-5">
          <h2 className="font-semibold mb-3">Pending balances</h2>

          {pending.length === 0 && <p className="text-slate-400 text-sm">Everything is settled.</p>}

          {pending.map((c) => (
            <div
              key={c.id}
              onClick={() => navigate("/dashboard", { state: { selectedContact: c } })}
              className="flex items-center gap-3 py-3 border-b border-slate-700 last:border-0 cursor-pointer hover:bg-slate-800 rounded-lg px-2"
            >
              <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold shrink-0">
                {c.name?.charAt(0)?.toUpperCase()}
              </div>
              <p className="flex-1 truncate">{c.name}</p>
              <div className="text-right">
                <p className={`font-semibold ${c.balance > 0 ? "text-green-400" : "text-red-400"}`}>{money(Math.abs(c.balance))}</p>
                <p className="text-xs text-slate-400">{c.balance > 0 ? "To receive" : "To pay"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Reports;