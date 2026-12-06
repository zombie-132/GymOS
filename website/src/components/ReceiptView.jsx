import {
  CheckCircle,
  Download,
  Printer,
} from "lucide-react";

import { downloadReceipt } from "../utils/downloadReceipt";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const formatPrice = (amount) =>
  Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function ReceiptView({ receipt }) {

  const details = [
    ["Receipt Number", receipt.receiptNumber],
    ["Member Name", receipt.memberName],
    ["Membership Plan", receipt.planName],
    ["Payment Date", formatDate(receipt.issuedAt)],
    ["Valid From", formatDate(receipt.startDate)],
    ["Valid Until", formatDate(receipt.endDate)],
    [
      "Payment Method",
      String(receipt.paymentMethod || "")
        .replaceAll("_", " ")
        .toUpperCase(),
    ],
  ];

  return (
    <div className="w-full max-w-xl mx-auto">

      <div className="bg-white text-neutral-900
      rounded-2xl overflow-hidden shadow-xl
      print:shadow-none print:rounded-none">

        {/* Header */}

        <div className="bg-neutral-950 text-white
        text-center p-8">

          <img
            src="/optimum-logo.png"
            alt={receipt.gymName}
            className="w-24 h-24 object-contain
            rounded-full mx-auto mb-4"
          />

          <h1 className="text-2xl font-bold break-words">
            {receipt.gymName}
          </h1>

          <p className="text-neutral-400 text-xs
          tracking-widest mt-3">
            MEMBERSHIP PAYMENT RECEIPT
          </p>

        </div>

        <div className="p-6 sm:p-8">

          {/* Payment Status */}

          <div className="text-center pb-7
          border-b border-neutral-200">

            <CheckCircle
              size={45}
              className="text-green-600 mx-auto mb-3"
            />

            <p className="text-neutral-500 text-sm">
              Amount Paid
            </p>

            <h2 className="text-4xl font-bold
            text-green-700 mt-2">

              {formatPrice(receipt.amountPaid)}

            </h2>

            <p className="text-green-600 text-xs
            font-semibold tracking-wider mt-3">
              PAYMENT RECEIVED
            </p>

          </div>

          {/* Receipt Details */}

          <div className="space-y-5 py-7">

            {details.map(([label, value]) => (

              <div
                key={label}
                className="flex justify-between gap-4 text-sm"
              >

                <span className="text-neutral-500 shrink-0">
                  {label}
                </span>

                <span className="font-semibold
                text-right break-words min-w-0">

                  {value}

                </span>

              </div>

            ))}

          </div>

          {/* Financial Details */}

          <div className="border-t border-dashed
          border-neutral-300 pt-6 space-y-4">

            <div className="flex justify-between text-sm">

              <span className="text-neutral-500">
                Package Cost
              </span>

              <span>
                {formatPrice(receipt.packageCost)}
              </span>

            </div>

            <div className="flex justify-between text-sm">

              <span className="text-neutral-500">
                Discount
              </span>

              <span className="text-green-700">
                - {formatPrice(receipt.discount)}
              </span>

            </div>

            <div className="flex justify-between text-sm">

              <span className="text-neutral-500">
                Tax
              </span>

              <span>
                {formatPrice(receipt.tax || 0)}
              </span>

            </div>

            <div className="bg-neutral-100 rounded-lg
            p-4 flex items-center justify-between">

              <span className="font-bold">
                Total Paid
              </span>

              <span className="font-bold text-xl">
                {formatPrice(receipt.amountPaid)}
              </span>

            </div>

          </div>

          {/* Footer */}

          <div className="text-center mt-8">

            <p className="font-medium text-sm">
              Thank you for choosing us!
            </p>

            <p className="text-neutral-400 text-xs mt-2">
              Computer-generated receipt
            </p>

          </div>

          {/* Actions */}

          <div className="grid sm:grid-cols-2 gap-3
          mt-7 print:hidden">

            <button
              onClick={() => downloadReceipt(receipt)}
              className="bg-neutral-950 text-white
              rounded-lg py-3 px-4 flex items-center
              justify-center gap-2 text-sm font-semibold"
            >

              <Download size={18} />
              Download PDF

            </button>

            <button
              onClick={() => window.print()}
              className="border border-neutral-300
              rounded-lg py-3 px-4 flex items-center
              justify-center gap-2 text-sm font-semibold"
            >

              <Printer size={18} />
              Print Receipt

            </button>

          </div>

        </div>

      </div>

      <p className="text-center text-neutral-500
      text-xs mt-5 print:hidden">

        Powered by GymOS

      </p>

    </div>
  );
}

export default ReceiptView;