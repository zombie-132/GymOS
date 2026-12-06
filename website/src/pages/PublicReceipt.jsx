import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

import {
  LoaderCircle,
  FileWarning,
} from "lucide-react";

import api from "../services/api";
import ReceiptView from "../components/ReceiptView";

function PublicReceipt() {
  const { token } = useParams();

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchReceipt = async () => {
      setLoading(true);
      setError("");
      setReceipt(null);

      try {
        const response = await api.get(
          `/public/receipts/${token}`,
          {
            signal: controller.signal,
            withCredentials: false,
          }
        );

        setReceipt(response.data.data);

      } catch  {
        if (controller.signal.aborted) return;

        setError("This receipt is unavailable or invalid.");

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReceipt();

    return () => controller.abort();
  }, [token]);

  useEffect(() => {
    const meta = document.createElement("meta");

    meta.name = "robots";
    meta.content = "noindex, nofollow";

    const referrer = document.createElement("meta");

    referrer.name = "referrer";
    referrer.content = "no-referrer";

    document.head.appendChild(meta);
    document.head.appendChild(referrer);

    return () => {
      meta.remove();
      referrer.remove();
    };
  }, []);

  return (
    <main className="min-h-screen bg-neutral-100
    text-neutral-900 px-4 py-10
    print:bg-white print:p-0">

      {loading ? (
        <div className="min-h-[70vh] flex
        flex-col items-center justify-center gap-4">

          <LoaderCircle
            size={35}
            className="animate-spin text-neutral-600"
          />

          <p className="text-neutral-500">
            Loading receipt...
          </p>

        </div>
      ) : error || !receipt ? (
        <div className="min-h-[70vh] flex flex-col
        items-center justify-center text-center">

          <FileWarning
            size={48}
            className="text-neutral-400 mb-5"
          />

          <h1 className="text-xl font-bold">
            Receipt Unavailable
          </h1>

          <p className="text-neutral-500 mt-3">
            {error || "Please contact your gym."}
          </p>

        </div>
      ) : (
        <ReceiptView receipt={receipt} />
      )}

    </main>
  );
}

export default PublicReceipt;