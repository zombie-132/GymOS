import { useState } from "react";

import {
  X,
  Fingerprint,
  CheckCircle,
  XCircle,
} from "lucide-react";

import api from "../../services/api";

function BiometricSimulator({ onClose, onSuccess }) {
  const [biometricId, setBiometricId] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();

    if (!biometricId.trim() || scanning) return;

    setScanning(true);
    setResult(null);

    try {
      const response = await api.post(
        "/attendance/simulate",
        { biometricId: biometricId.trim() }
      );

      setResult({
        success: true,
        member: response.data.data.member.name,
        message: "Check-in successful",
      });

      onSuccess("Simulated check-in recorded.");

    } catch (err) {
      setResult({
        success: false,
        message:
          err.response?.data?.message ||
          "Unable to verify member.",
      });
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80
    backdrop-blur-sm flex items-center justify-center p-4">

      <div className="bg-neutral-900 border border-white/10
      rounded-2xl w-full max-w-md p-6 space-y-6">

        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">
              Biometric Terminal
            </h2>

            <p className="text-orange-400 text-xs mt-1">
              Simulation Mode
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={scanning}
            aria-label="Close simulator"
          >
            <X size={24} />
          </button>
        </div>

        <div className="bg-neutral-950 border border-white/10
        rounded-xl p-8 text-center">

          <Fingerprint
            size={85}
            className={`mx-auto ${
              scanning
                ? "animate-pulse text-blue-400"
                : result?.success
                ? "text-lime-400"
                : result
                ? "text-red-400"
                : "text-neutral-500"
            }`}
          />

          <p className="mt-5 font-semibold">
            {scanning
              ? "Verifying membership..."
              : result
              ? result.success
                ? "Access Granted"
                : "Verification Failed"
              : "Ready to Scan"}
          </p>

          {result && (
            <div className="mt-4">

              {result.success ? (
                <>
                  <CheckCircle
                    className="mx-auto text-lime-400 mb-2"
                  />

                  <p className="text-lime-400">
                    Welcome, {result.member}
                  </p>
                </>
              ) : (
                <>
                  <XCircle
                    className="mx-auto text-red-400 mb-2"
                  />

                  <p className="text-red-400 text-sm">
                    {result.message}
                  </p>
                </>
              )}

            </div>
          )}

        </div>

        <form onSubmit={handleScan} className="space-y-4">

          <label className="block text-sm">
            Machine Biometric ID
          </label>

          <input
            value={biometricId}
            onChange={(e) => {
              setBiometricId(e.target.value);
              setResult(null);
            }}
            placeholder="e.g. 101"
            required
            maxLength={50}
            disabled={scanning}
            className="w-full bg-neutral-950 border
            border-white/10 rounded-lg px-4 py-3
            outline-none focus:border-lime-400"
          />

          <button
            type="submit"
            disabled={scanning || !biometricId.trim()}
            className="w-full bg-lime-400 text-black
            font-bold rounded-lg py-3 disabled:opacity-40"
          >
            {scanning ? "Scanning..." : "Simulate Scan"}
          </button>

        </form>

        <p className="text-neutral-500 text-xs text-center">
          No physical fingerprint scanner is connected.
          Successful scans create actual attendance records.
        </p>

      </div>
    </div>
  );
}

export default BiometricSimulator;