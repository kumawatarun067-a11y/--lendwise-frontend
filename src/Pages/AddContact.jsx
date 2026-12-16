
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { contactAPI } from "../api/api";

const AddContact = () => {
  const navigate = useNavigate();

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const addContact = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[0-9]{10}$/.test(newPhone)) {
      setError("Please enter a valid 10 digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const savedContact = await contactAPI.add({
        name: newName.trim(),
        phone: newPhone,
      });

      alert("Contact added successfully!");

      navigate("/dashboard", {
        state: {
          selectedContact: savedContact,
        },
      });

    } catch (err) {
      setError(err.message || "Failed to add contact");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1224] text-white p-6">

      <div className="max-w-2xl mx-auto">

        {/* HEADER */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-slate-400 hover:text-white mb-5"
          >
            ← Back
          </button>

          <h1 className="text-2xl font-bold">
            Add New Contact
          </h1>

          <p className="text-slate-400 mt-2">
            Add a person to your contact list.
          </p>
        </div>

        {/* FORM CARD */}
        <div className="bg-[#111a30] border border-slate-700 rounded-xl p-6">

          <form onSubmit={addContact}>

            <div className="mb-5">
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>

              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter full name"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Mobile Number
              </label>

              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="Enter 10 digit mobile number"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm mb-4">
                {error}
              </p>
            )}

            <div className="flex gap-3">

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 border border-slate-600 py-3 rounded-lg hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Contact"}
              </button>

            </div>

          </form>
        </div>

      </div>
    </div>
  );
};

export default AddContact;
