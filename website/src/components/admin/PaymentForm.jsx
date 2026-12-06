import { useState, useEffect } from "react";
import {
  X,
  Wallet,
  LoaderCircle,
  CheckCircle,
} from "lucide-react";

import api from "../../services/api";

const inputClass =
  "w-full bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400";

const formatPrice = (value) =>
  Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function PaymentForm({ membershipId, onClose, onSuccess }) {
  const [memberships, setMemberships] = useState([]);
  const [selectedId, setSelectedId] = useState(
    membershipId || ""
  );

  const [method, setMethod] = useState("cash");
  const [transactionId, setTransactionId] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchMemberships = async () => {
      try {
        const response = await api.get("/memberships", {
          params: {
            status: "pending",
            limit: 100,
          },
          signal: controller.signal,
        });

        let data = response.data.data;

        if (
          membershipId &&
          !data.some((item) => item._id === membershipId)
        ) {
          const result = await api.get(
            `/memberships/${membershipId}`,
            { signal: controller.signal }
          );

          if (result.data.data.status === "pending") {
            data = [result.data.data, ...data];
          }
        }

        setMemberships(data);

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
          "Unable to load pending memberships."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMemberships();

    return () => controller.abort();
  }, [membershipId]);

  const selectedMembership = memberships.find(
    (item) => item._id === selectedId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!selectedMembership) {
      setError("Select a pending membership.");
      return;
    }

    if (method !== "cash" && !transactionId.trim()) {
      setError("Transaction reference is required.");
      return;
    }

    if (!confirmed) {
      setError("Please confirm that payment was received.");
      return;
    }

    setSaving(true);

    try {
      const response = await api.post("/payments", {
        membershipId: selectedId,
        paymentMethod: method,
        transactionId:
          method === "cash" ? "" : transactionId.trim(),
        notes: notes.trim(),
      });

      onSuccess(response.data.data);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to record payment."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70
    backdrop-blur-sm flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
        className="w-full max-w-xl max-h-[90dvh]
        overflow-y-auto bg-neutral-900 border
        border-white/10 rounded-2xl"
      >

        {/* Header */}

        <div className="sticky top-0 z-10 bg-neutral-900
        border-b border-white/10 p-6 flex
        items-center justify-between">

          <div>
            <h2 id="payment-title" className="text-2xl font-bold">
              Record Payment
            </h2>

            <p className="text-neutral-400 text-sm mt-1">
              Collect membership fees and generate receipt.
            </p>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close payment form"
            className="text-neutral-400 hover:text-white"
          >
            <X size={24} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5"
        >

          {error && (
            <p role="alert" className="bg-red-500/10
            border border-red-500/20 text-red-400
            rounded-lg p-4">
              {error}
            </p>
          )}

          {/* Membership Selection */}

          <label className="block">

            <span className="block text-sm mb-2">
              Pending Membership *
            </span>

            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setConfirmed(false);
              }}
              disabled={loading || saving}
              required
              className={inputClass}
            >
              <option value="">
                {loading
                  ? "Loading memberships..."
                  : "Select membership"}
              </option>

              {memberships.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.memberId?.name} — {item.planName}
                  {" — "}
                  {formatPrice(item.finalPrice)}
                </option>
              ))}

            </select>

          </label>

          {!loading && memberships.length === 0 && (
            <p className="text-orange-400 text-sm">
              No pending memberships available.
            </p>
          )}

          {/* Payment Summary */}

          {selectedMembership && (
            <div className="bg-neutral-950 border
            border-white/10 rounded-xl p-5 space-y-4">

              <div className="flex items-center gap-3">
                <Wallet className="text-lime-400" />

                <div>
                  <p className="font-semibold">
                    {selectedMembership.memberId?.name}
                  </p>

                  <p className="text-neutral-500 text-sm">
                    {selectedMembership.planName}
                  </p>
                </div>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-neutral-400">
                  Package Price
                </span>

                <span>
                  {formatPrice(selectedMembership.originalPrice)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-neutral-400">
                  Discount
                </span>

                <span className="text-lime-400">
                  - {formatPrice(selectedMembership.discount)}
                </span>
              </div>

              <div className="border-t border-white/10 pt-4">

                <p className="text-neutral-400 text-sm">
                  Amount to Collect
                </p>

                <h3 className="text-4xl font-bold
                text-lime-400 mt-2">
                  {formatPrice(selectedMembership.finalPrice)}
                </h3>

              </div>

            </div>
          )}

          {/* Payment Method */}

          <div>
            <p className="text-sm mb-3">
              Payment Method *
            </p>

            <div className="grid grid-cols-2 gap-3">

              {[
                ["cash", "Cash"],
                ["upi", "UPI"],
                ["card", "Debit / Credit Card"],
                ["bank_transfer", "Bank Transfer"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setMethod(value);
                    setTransactionId("");
                    setConfirmed(false);
                  }}
                  className={`border rounded-lg p-4
                  text-sm transition ${
                    method === value
                      ? "border-lime-400 bg-lime-400/10 text-lime-400"
                      : "border-white/10 bg-neutral-950"
                  }`}
                >
                  {label}
                </button>
              ))}

            </div>
          </div>

          {/* Transaction Reference */}

          {method !== "cash" && (
            <label className="block">

              <span className="block text-sm mb-2">
                Transaction Reference *
              </span>

              <input
                value={transactionId}
                onChange={(e) => {
                  setTransactionId(e.target.value);
                  setConfirmed(false);
                }}
                maxLength={150}
                required
                disabled={saving}
                placeholder="Enter transaction ID or UTR"
                className={inputClass}
              />

            </label>
          )}

          {/* Notes */}

          <label className="block">

            <span className="block text-sm mb-2">
              Payment Notes
            </span>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              rows={3}
              disabled={saving}
              placeholder="Optional payment remarks"
              className={inputClass}
            />

          </label>

          {/* Payment Confirmation */}

          <label className="flex items-start gap-3
          bg-neutral-950 border border-white/10
          rounded-lg p-4 cursor-pointer">

            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              disabled={saving}
              required
              className="accent-lime-400 mt-1"
            />

            <div>
              <p className="text-sm font-medium">
                Payment Received
              </p>

              <p className="text-neutral-500 text-xs mt-1">
                I confirm that the full membership payment
                has been received and verified.
              </p>
            </div>

          </label>

          {/* Submit Buttons */}

          <div className="flex flex-wrap justify-end gap-3">

            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="border border-white/10
              rounded-lg px-5 py-3"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                loading ||
                !selectedMembership ||
                !confirmed
              }
              className="bg-lime-400 text-black font-bold
              px-5 py-3 rounded-lg flex items-center gap-2
              hover:bg-lime-300 disabled:opacity-50"
            >

              {saving ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <CheckCircle size={18} />
              )}

              {saving ? "Processing..." : "Confirm Payment"}

            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default PaymentForm;