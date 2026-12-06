import { useState, useEffect } from "react";
import { X, Search, UserCheck } from "lucide-react";
import api from "../../services/api";

function CheckInForm({ onClose, onSuccess }) {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          "/attendance/members",
          {
            params: { search, limit: 20 },
            signal: controller.signal,
          }
        );

        setMembers(response.data.data);
      } catch (err) {
        if (controller.signal.aborted) return;

        setMembers([]);
        setError(
          err.response?.data?.message ||
          "Unable to load members."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const handleCheckIn = async (e) => {
    e.preventDefault();

    if (!selected || saving) return;

    setSaving(true);
    setError("");

    try {
      const response = await api.post(
        "/attendance/check-in",
        { memberId: selected._id }
      );

      onSuccess(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to check in."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70
    backdrop-blur-sm flex items-center justify-center p-4">

      <form
        onSubmit={handleCheckIn}
        className="bg-neutral-900 border border-white/10
        rounded-2xl w-full max-w-lg p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Manual Check-in
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex items-center gap-3
        bg-neutral-950 border border-white/10
        rounded-lg px-4">

          <Search size={20} className="text-neutral-500" />

          <input
            value={search}
            disabled={saving}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelected(null);
            }}
            placeholder="Search name, phone or member ID"
            className="w-full bg-transparent
            outline-none py-3 text-sm"
          />
        </div>

        {error && (
          <p role="alert" className="text-red-400 text-sm
          bg-red-500/10 rounded-lg p-3">
            {error}
          </p>
        )}

        <div className="max-h-64 overflow-y-auto space-y-2">

          {loading ? (
            <p className="text-neutral-500 text-sm p-4">
              Loading members...
            </p>
          ) : members.length === 0 ? (
            <p className="text-neutral-500 text-sm p-4">
              No active members found.
            </p>
          ) : (
            members.map((member) => (
              <button
                key={member._id}
                type="button"
                disabled={saving}
                onClick={() => setSelected(member)}
                className={`w-full text-left border
                rounded-lg p-4 ${
                  selected?._id === member._id
                    ? "border-lime-400 bg-lime-400/5"
                    : "border-white/10 bg-neutral-950"
                }`}
              >
                <p className="font-medium">
                  {member.name}
                </p>

                <p className="text-neutral-500 text-xs mt-1">
                  {member.memberId} · {member.phone}
                </p>
              </button>
            ))
          )}

        </div>

        <button
          type="submit"
          disabled={!selected || saving || loading}
          className="w-full bg-lime-400 text-black
          font-bold rounded-lg py-3 flex
          items-center justify-center gap-2
          disabled:opacity-40"
        >
          <UserCheck size={20} />

          {saving ? "Verifying..." : "Confirm Check-in"}
        </button>

        <p className="text-neutral-500 text-xs text-center">
          Membership validity will be verified automatically.
        </p>
      </form>
    </div>
  );
}

export default CheckInForm;