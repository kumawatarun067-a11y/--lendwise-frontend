import React, { useEffect, useState, useMemo, useRef } from "react";

import { useLocation } from "react-router-dom";
import { contactAPI, transactionAPI } from "../api/api";

import {
  TYPES,
  money,
  getDate,
  getContactId,
  getBalances,
  getTotals,
  balanceText,
} from "../utils/ledger";

const today = () => new Date().toISOString().split("T")[0];

function Dashboard() {
  const location = useLocation();

  const [contacts, setContacts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [selectedId, setSelectedId] = useState(
    location.state?.selectedContact?.id || null,
  );

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState("LENT");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    amount: "",
    note: "",
    transactionDate: today(),
  });

  const bottomRef = useRef(null);

  // RECEIVE SEARCH FROM NAVBAR
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchQuery = params.get("search") || "";

    setSearch(searchQuery);

    if (searchQuery.trim()) {
      setSelectedId(null);
    }
  }, [location.search]);

  // LOAD CONTACTS
  const loadContacts = async () => {
    try {
      const data = await contactAPI.getAll();

      setContacts(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load contacts");
    } finally {
      setLoading(false);
    }
  };

  // LOAD TRANSACTIONS
  const loadTransactions = async () => {
    try {
      const data = await transactionAPI.getAll();

      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Transaction loading error:", err);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    loadContacts();
    loadTransactions();

    window.addEventListener("contactAdded", loadContacts);

    return () => {
      window.removeEventListener("contactAdded", loadContacts);
    };
  }, []);

  // SELECTED CONTACT
  const selectedContact = contacts.find((c) => c.id === selectedId) || null;

  // BALANCES
  const balances = useMemo(() => getBalances(transactions), [transactions]);

  const { toReceive, toPay } = getTotals(balances);

  // TRANSACTION SUMMARY CALCULATION
  const transactionSummary = useMemo(() => {
    const summary = {
      LENT: 0,
      BORROWED: 0,
      RECEIVED: 0,
      PAID: 0,
    };

    transactions.forEach((transaction) => {
      const amount = Number(transaction.amount) || 0;

      if (summary[transaction.type] !== undefined) {
        summary[transaction.type] += amount;
      }
    });

    return summary;
  }, [transactions]);

  // TRANSACTION SUMMARY CARDS
  const summaryCards = [
    {
      type: "LENT",
      title: "Give Money",
      subtitle: "Total money given",
      amount: transactionSummary.LENT,
      icon: "↗",
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    {
      type: "BORROWED",
      title: "Take Money",
      subtitle: "Total money borrowed",
      amount: transactionSummary.BORROWED,
      icon: "↙",
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
    },
    {
      type: "RECEIVED",
      title: "Receive Payment",
      subtitle: "Total money received",
      amount: transactionSummary.RECEIVED,
      icon: "↓",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    {
      type: "PAID",
      title: "Make Payment",
      subtitle: "Total money paid",
      amount: transactionSummary.PAID,
      icon: "↑",
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      border: "border-orange-500/20",
    },
  ];

  // CONTACT TRANSACTION HISTORY
  const history = transactions
    .filter((t) => getContactId(t) === Number(selectedId))
    .sort((a, b) => new Date(getDate(a)) - new Date(getDate(b)));

  // FILTER CONTACTS FROM NAVBAR SEARCH
  const filteredContacts = contacts.filter((c) => {
    const query = search.trim().toLowerCase();

    return (
      c.name?.toLowerCase().includes(query) ||
      c.phone?.toString().includes(query)
    );
  });

  // AUTO SCROLL
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [history.length, selectedId]);

  // OPEN TRANSACTION FORM
  const openForm = (t) => {
    setType(t);

    setFormData({
      amount: "",
      note: "",
      transactionDate: today(),
    });

    setFormError("");
    setShowForm(true);
  };

  // SAVE TRANSACTION
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.amount || Number(formData.amount) <= 0) {
      setFormError("Please enter a valid amount");
      return;
    }

    try {
      setSaving(true);

      await transactionAPI.add({
        contactId: selectedContact.id,
        type,
        amount: Number(formData.amount),
        note: formData.note.trim(),
        transactionDate: formData.transactionDate,
      });

      await loadTransactions();

      setShowForm(false);
    } catch (err) {
      setFormError(err.message || "Unable to save transaction");
    } finally {
      setSaving(false);
    }
  };

  // TRANSACTION ACTIONS
  const actions = [
    ["LENT", "+ Give Money", "bg-green-600 hover:bg-green-700"],
    ["BORROWED", "+ Take Money", "bg-red-600 hover:bg-red-700"],
    ["RECEIVED", "Receive Payment", "bg-blue-600 hover:bg-blue-700"],
    ["PAID", "Make Payment", "bg-orange-600 hover:bg-orange-700"],
  ];

  return (
    <div className="w-full min-w-0">
      {/* MAIN DASHBOARD CONTAINER */}
      <div
        className="
          w-full
          h-[calc(100dvh-100px)]
          sm:h-[calc(100dvh-110px)]
          lg:h-[calc(100dvh-120px)]
          min-h-[600px]
          flex
          flex-col
          bg-slate-900
          text-slate-100
          overflow-hidden
          rounded-xl
          border border-slate-700
        "
      >
        {/* ================================== */}
        {/* TOP TRANSACTION OVERVIEW CARDS     */}
        {/* ================================== */}

        <div
          className="
          w-full
          bg-[#111a30]
          p-3 sm:p-4
          border-b border-slate-700
          shrink-0
        "
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Transaction Overview
              </h2>

              <p className="text-[10px] sm:text-xs text-slate-400 mt-1">
                Your total transaction summary
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {summaryCards.map((card) => (
              <div
                key={card.type}
                className={`
                  ${card.bg}
                  ${card.border}
                  border
                  rounded-xl
                  p-3 sm:p-4
                  min-w-0
                  transition
                  hover:scale-[1.02]
                `}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`
                    text-xl sm:text-2xl
                    font-bold
                    ${card.color}
                  `}
                  >
                    {card.icon}
                  </span>

                  <span
                    className="
                    text-[10px]
                    sm:text-xs
                    text-slate-300
                    font-medium
                    text-right
                  "
                  >
                    {card.title}
                  </span>
                </div>

                <h3
                  className={`
                  text-base
                  sm:text-xl
                  lg:text-2xl
                  font-bold
                  ${card.color}
                  break-all
                `}
                >
                  {money(card.amount)}
                </h3>

                <p className="text-[9px] sm:text-[11px] text-slate-400 mt-1">
                  {card.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ================================== */}
        {/* CONTACT LIST + CHAT PANEL         */}
        {/* ================================== */}

        <div className="flex flex-1 min-h-0 min-w-0">
          {/* CONTACT LIST */}
          <div
            className={`
              ${selectedContact ? "hidden md:flex" : "flex"}
              w-full
              md:w-[34%]
              md:min-w-[190px]
              md:max-w-[260px]
              lg:w-80
              lg:max-w-none
              xl:w-[380px]
              border-r
              border-slate-700
              flex-col
              shrink-0
              bg-[#111a30]
              min-h-0
            `}
          >
            {/* CONTACT HEADER */}
            <div className="px-3 sm:px-4 py-4 border-b border-slate-700 shrink-0">
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Contacts
              </h2>

              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {contacts.length} saved contacts
              </p>
            </div>

            {/* CONTACTS */}
            <div className="flex-1 overflow-y-auto">
              {loading && (
                <p className="text-center text-slate-400 p-6">
                  Loading contacts...
                </p>
              )}

              {error && (
                <p className="text-center text-red-400 p-6 break-words">
                  {error}
                </p>
              )}

              {!loading &&
                !error &&
                filteredContacts.map((c) => {
                  const bal = balances[c.id] || 0;

                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className={`
                      flex items-center
                      gap-2 sm:gap-3
                      p-3 sm:p-4
                      border-b border-slate-700
                      cursor-pointer
                      transition
                      ${
                        selectedId === c.id
                          ? "bg-blue-900/40"
                          : "hover:bg-slate-800"
                      }
                    `}
                    >
                      {/* AVATAR */}
                      <div
                        className="
                      w-10 h-10
                      sm:w-12 sm:h-12
                      rounded-full
                      bg-blue-500/20
                      flex items-center
                      justify-center
                      text-lg sm:text-xl
                      font-bold
                      text-blue-400
                      shrink-0
                    "
                      >
                        {c.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      {/* CONTACT DETAILS */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate text-sm sm:text-base">
                          {c.name}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-400 truncate mt-1">
                          {c.phone}
                        </p>
                      </div>

                      {/* BALANCE */}
                      {bal !== 0 && (
                        <span
                          className={`
                          text-xs sm:text-sm
                          font-semibold
                          shrink-0
                          ${bal > 0 ? "text-green-400" : "text-red-400"}
                        `}
                        >
                          {money(Math.abs(bal))}
                        </span>
                      )}
                    </div>
                  );
                })}

              {!loading && !error && filteredContacts.length === 0 && (
                <p className="text-center text-slate-400 p-6 text-sm">
                  No contacts found
                </p>
              )}
            </div>
          </div>

          {/* CHAT PANEL */}
          <div
            className={`
              ${selectedContact ? "flex" : "hidden md:flex"}
              flex-1
              flex-col
              bg-slate-900
              min-w-0
              min-h-0
            `}
          >
            {selectedContact ? (
              <>
                {/* CONTACT HEADER */}
                <div
                  className="
                  min-h-[65px]
                  sm:min-h-[75px]
                  bg-slate-800
                  flex items-center
                  px-3 sm:px-5 lg:px-6
                  gap-2 sm:gap-3
                  border-b border-slate-700
                  shrink-0
                "
                >
                  {/* MOBILE BACK BUTTON */}
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="
                      md:hidden
                      text-2xl
                      text-slate-300
                      hover:text-white
                      pr-1
                      shrink-0
                    "
                    aria-label="Back to contacts"
                  >
                    ←
                  </button>

                  {/* AVATAR */}
                  <div
                    className="
                    w-10 h-10
                    sm:w-11 sm:h-11
                    rounded-full
                    bg-blue-500/20
                    flex items-center
                    justify-center
                    font-bold
                    text-lg sm:text-xl
                    text-blue-400
                    shrink-0
                  "
                  >
                    {selectedContact.name?.charAt(0)?.toUpperCase()}
                  </div>

                  {/* CONTACT INFO */}
                  <div className="min-w-0">
                    <h2 className="font-semibold text-white truncate text-sm sm:text-base">
                      {selectedContact.name}
                    </h2>

                    <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                      {selectedContact.phone} ·{" "}
                      {balanceText(
                        selectedContact.name,
                        balances[selectedContact.id] || 0,
                      )}
                    </p>
                  </div>
                </div>

                {/* TRANSACTION HISTORY */}
                <div
                  className="
                  flex-1
                  overflow-y-auto
                  p-3 sm:p-4 lg:p-8
                "
                >
                  <div className="text-center mb-5 sm:mb-6">
                    <span
                      className="
                      inline-block
                      bg-slate-800
                      text-slate-400
                      text-[10px] sm:text-xs
                      px-3 sm:px-4
                      py-2
                      rounded-lg
                      border border-slate-700
                    "
                    >
                      Your transaction history is private
                    </span>
                  </div>

                  {history.length > 0 ? (
                    history.map((item) => (
                      <div
                        key={item.id}
                        className={`
                          flex mb-4 sm:mb-5
                          ${
                            item.type === "BORROWED" || item.type === "RECEIVED"
                              ? "justify-start"
                              : "justify-end"
                          }
                        `}
                      >
                        {/* TRANSACTION CARD */}
                        <div
                          className="
                          w-fit
                          max-w-[90%]
                          sm:max-w-sm
                          p-3 sm:p-4
                          rounded-xl
                          border
                          bg-slate-800
                          border-slate-700
                          overflow-hidden
                        "
                        >
                          <p className="text-[11px] sm:text-xs text-slate-400 mb-2">
                            {getDate(item)}
                          </p>

                          <p
                            className={`
                              font-semibold
                              text-sm sm:text-base
                              ${TYPES[item.type]?.color || "text-white"}
                            `}
                          >
                            {TYPES[item.type]?.label || item.type}
                          </p>

                          <h2
                            className="
                            text-xl sm:text-2xl
                            font-bold
                            text-white
                            my-2
                            break-words
                          "
                          >
                            {money(item.amount)}
                          </h2>

                          {item.note && (
                            <p
                              className="
                              text-xs sm:text-sm
                              text-slate-300
                              break-words
                            "
                            >
                              {item.note}
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div
                      className="
                      text-center
                      mt-10 sm:mt-16
                      px-3
                    "
                    >
                      <div className="text-4xl sm:text-5xl mb-4">💬</div>

                      <p className="text-white font-semibold text-sm sm:text-base">
                        No transaction history yet
                      </p>

                      <p className="text-slate-400 text-xs sm:text-sm mt-2">
                        Start by adding a borrow or lend transaction.
                      </p>
                    </div>
                  )}

                  <div ref={bottomRef} />
                </div>

                {/* TRANSACTION BUTTONS */}
                <div
                  className="
                  bg-slate-800
                  border-t border-slate-700
                  p-2 sm:p-3
                  grid
                  grid-cols-2
                  lg:grid-cols-4
                  gap-2
                  shrink-0
                "
                >
                  {actions.map(([t, label, style]) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => openForm(t)}
                      className={`
                        ${style}
                        text-white
                        px-2 sm:px-3
                        py-2.5 sm:py-3
                        rounded-lg
                        text-xs sm:text-sm
                        font-medium
                        transition
                        active:scale-[0.98]
                      `}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              /* EMPTY CHAT SCREEN */
              <div
                className="
                flex-1
                flex items-center
                justify-center
                text-center
                p-4 sm:p-6
              "
              >
                <div>
                  <div className="text-5xl sm:text-7xl mb-5">💬</div>

                  <h1
                    className="
                    text-2xl sm:text-3xl
                    font-semibold
                    text-white
                    mb-3
                  "
                  >
                    LendWise
                  </h1>

                  <p className="text-slate-400 text-xs sm:text-sm">
                    Select a contact to view Borrow & Lend history.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================================== */}
        {/* TRANSACTION MODAL                  */}
        {/* ================================== */}

        {showForm && (
          <div
            className="
            fixed inset-0
            z-50
            bg-black/70
            flex items-end
            sm:items-center
            justify-center
            sm:p-4
          "
          >
            <form
              onSubmit={handleSubmit}
              className="
                w-full
                max-w-md
                max-h-[90dvh]
                overflow-y-auto
                bg-[#111a30]
                border border-slate-700
                rounded-t-2xl
                sm:rounded-xl
                p-4 sm:p-6
              "
            >
              {/* MODAL HEADER */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {TYPES[type].label}
                </h2>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="
                    text-slate-400
                    hover:text-white
                    text-2xl
                    px-2
                  "
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-400 mb-4">
                Contact: {selectedContact?.name}
              </p>

              {/* AMOUNT */}
              <label className="block text-sm text-slate-300 mb-2">
                Amount (₹)
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: e.target.value,
                  })
                }
                placeholder="Enter amount"
                className="
                  w-full
                  bg-slate-900
                  border border-slate-700
                  rounded-lg
                  px-4 py-3
                  text-sm sm:text-base
                  text-white
                  outline-none
                  focus:border-blue-500
                  mb-4
                "
              />

              {/* DATE */}
              <label className="block text-sm text-slate-300 mb-2">Date</label>

              <input
                type="date"
                required
                value={formData.transactionDate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    transactionDate: e.target.value,
                  })
                }
                className="
                  w-full
                  bg-slate-900
                  border border-slate-700
                  rounded-lg
                  px-4 py-3
                  text-sm sm:text-base
                  text-white
                  outline-none
                  focus:border-blue-500
                  mb-4
                "
              />

              {/* NOTE */}
              <label className="block text-sm text-slate-300 mb-2">
                Message / Note
              </label>

              <textarea
                rows="3"
                value={formData.note}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    note: e.target.value,
                  })
                }
                placeholder="Write a message about this transaction..."
                className="
                  w-full
                  bg-slate-900
                  border border-slate-700
                  rounded-lg
                  px-4 py-3
                  text-sm sm:text-base
                  text-white
                  outline-none
                  focus:border-blue-500
                  mb-4
                  resize-none
                "
              />

              {/* ERROR */}
              {formError && (
                <p className="text-red-400 text-xs sm:text-sm mb-4">
                  {formError}
                </p>
              )}

              {/* MODAL BUTTONS */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="
                    flex-1
                    bg-slate-700
                    text-white
                    py-3
                    rounded-lg
                    text-sm
                    hover:bg-slate-600
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="
                    flex-1
                    bg-blue-600
                    text-white
                    py-3
                    rounded-lg
                    text-sm
                    hover:bg-blue-700
                    disabled:opacity-50
                  "
                >
                  {saving ? "Saving..." : "Save Transaction"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
