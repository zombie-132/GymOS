import { useState, useEffect, useCallback } from "react";

import {
  Wallet,
  Users,
  Fingerprint,
  TrendingUp,
  Download,
  RefreshCw,
  Clock,
  CreditCard,
  Percent,
  Receipt,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { exportReport } from "../../utils/exportReport";

const COLORS = [
  "#a3e635",
  "#60a5fa",
  "#c084fc",
  "#fb923c",
  "#f87171",
  "#22d3ee",
];

const formatMoney = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const formatMonth = (month) =>
  new Date(`${month}-01T00:00:00Z`)
    .toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    });

const formatDay = (date) =>
  new Date(`${date}T00:00:00Z`)
    .toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });

const formatLabel = (value) =>
  String(value || "").replaceAll("_", " ");

const getToday = () =>
  new Date(Date.now() + 330 * 60000)
    .toISOString()
    .slice(0, 10);

const getPeriod = (months) => {
  const today = getToday();

  const start = new Date(
    `${today.slice(0, 7)}-01T00:00:00Z`
  );

  start.setUTCMonth(
    start.getUTCMonth() - (months - 1)
  );

  return {
    from: start.toISOString().slice(0, 10),
    to: today,
  };
};

const tooltipStyle = {
  backgroundColor: "#171717",
  border: "1px solid #404040",
  borderRadius: "10px",
  color: "#ffffff",
};

const panelClass =
  "bg-neutral-900 border border-white/10 rounded-xl p-5 sm:p-6";

const inputClass =
  "bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400 text-sm";

function Reports() {
  const { user } = useAuth();

  const [range, setRange] = useState(
    () => getPeriod(6)
  );

  const [appliedRange, setAppliedRange] = useState(
    () => getPeriod(6)
  );

  const [preset, setPreset] = useState("6");

  const [report, setReport] = useState(null);
  const [period, setPeriod] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwner = user?.role === "owner";

  // Fetch report from backend

  const fetchReports = useCallback(async (signal) => {
    if (!isOwner) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/reports", {
        params: appliedRange,
        signal,
      });

      if (signal?.aborted) return;

      setReport(response.data.data);
      setPeriod(response.data.period);

    } catch (err) {
      if (signal?.aborted) return;

      setReport(null);

      setError(
        err.response?.data?.message ||
        "Unable to generate report."
      );

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [appliedRange, isOwner]);

   useEffect(() => {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    fetchReports(controller.signal);
  }, 0);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}, [fetchReports]);

  // Change reporting period

  const handlePreset = (value) => {
    setPreset(value);

    if (value === "custom") return;

    const nextRange = getPeriod(Number(value));

    setRange(nextRange);
    setAppliedRange(nextRange);
  };

  // Apply custom date range

  const applyDateRange = (e) => {
    e.preventDefault();

    setError("");

    if (!range.from || !range.to) {
      setError("Select both reporting dates.");
      return;
    }

    if (range.from > range.to) {
      setError("Start date cannot be after end date.");
      return;
    }

    const days =
      (
        new Date(range.to) -
        new Date(range.from)
      ) / 86400000 + 1;

    if (days > 366) {
      setError("Maximum reporting period is 366 days.");
      return;
    }

    setAppliedRange({ ...range });
  };

  const summary = report?.summary || {};

  const statCards = [
    {
      title: "Total Revenue",
      value: formatMoney(summary.totalRevenue),
      icon: Wallet,
      color: "text-lime-400",
    },
    {
      title: "Membership Sales",
      value: formatNumber(summary.membershipSales),
      icon: Users,
      color: "text-blue-400",
    },
    {
      title: "Total Check-ins",
      value: formatNumber(summary.totalCheckIns),
      icon: Fingerprint,
      color: "text-purple-400",
    },
    {
      title: "Conversion Rate",
      value: `${summary.conversionRate || 0}%`,
      icon: TrendingUp,
      color: "text-orange-400",
    },
    {
      title: "Average Payment",
      value: formatMoney(summary.averagePayment),
      icon: CreditCard,
      color: "text-blue-400",
    },
    {
      title: "Total Discounts",
      value: formatMoney(summary.totalDiscount),
      icon: Percent,
      color: "text-orange-400",
    },
    {
      title: "Completed Workouts",
      value: formatNumber(summary.completedSessions),
      icon: Receipt,
      color: "text-lime-400",
    },
    {
      title: "Average Workout",
      value: `${summary.averageWorkoutMinutes || 0} min`,
      icon: Clock,
      color: "text-purple-400",
    },
  ];

  if (!isOwner) {
    return (
      <p className="text-red-400">
        Only the gym owner can access business reports.
      </p>
    );
  }

  return (
    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center
      justify-between gap-4">

        <div>
          <p className="text-lime-400 text-xs tracking-widest">
            BUSINESS INTELLIGENCE
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Reports & Analytics
          </h1>

          <p className="text-neutral-400 mt-2">
            Understand your gym's financial and operational
            performance.
          </p>
        </div>

        <div className="flex gap-3">

          <button
            onClick={() => fetchReports()}
            disabled={loading}
            aria-label="Refresh reports"
            className="bg-neutral-900 border border-white/10
            rounded-lg p-3 disabled:opacity-40"
          >
            <RefreshCw
              size={20}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            disabled={!report || !period || loading}
            onClick={() => exportReport(report, period)}
            className="bg-lime-400 text-black font-bold
            px-5 py-3 rounded-lg flex items-center gap-2
            disabled:opacity-40"
          >
            <Download size={20} />
            Export CSV
          </button>

        </div>
      </div>

      {/* Date Range Filters */}

      <form
        onSubmit={applyDateRange}
        className={`${panelClass} flex flex-wrap
        items-end gap-4`}
      >

        <div>
          <label className="block text-xs
          text-neutral-400 mb-2">
            Reporting Period
          </label>

          <select
            value={preset}
            onChange={(e) =>
              handlePreset(e.target.value)
            }
            className={inputClass}
          >
            <option value="1">This Month</option>
            <option value="3">Last 3 Months</option>
            <option value="6">Last 6 Months</option>
            <option value="12">Last 12 Months</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        <div>
          <label className="block text-xs
          text-neutral-400 mb-2">
            From
          </label>

          <input
            type="date"
            value={range.from}
            max={range.to || getToday()}
            onChange={(e) => {
              setPreset("custom");

              setRange((prev) => ({
                ...prev,
                from: e.target.value,
              }));
            }}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-xs
          text-neutral-400 mb-2">
            To
          </label>

          <input
            type="date"
            value={range.to}
            min={range.from}
            max={getToday()}
            onChange={(e) => {
              setPreset("custom");

              setRange((prev) => ({
                ...prev,
                to: e.target.value,
              }));
            }}
            className={inputClass}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-neutral-800 border border-white/10
          rounded-lg px-5 py-3 text-sm
          hover:border-lime-400 disabled:opacity-40"
        >
          Apply Filters
        </button>

      </form>

      {error && (
        <p role="alert" className="bg-red-500/10
        border border-red-500/20 text-red-400
        rounded-lg p-4">
          {error}
        </p>
      )}

      {loading ? (

        <div className="py-24 text-center">

          <RefreshCw
            size={35}
            className="animate-spin text-lime-400 mx-auto mb-4"
          />

          <p className="text-neutral-400">
            Generating business report...
          </p>

        </div>

      ) : report && (

        <>

          {/* Business Statistics */}

          <div className="grid sm:grid-cols-2
          xl:grid-cols-4 gap-4">

            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className={panelClass}
                >

                  <Icon
                    size={25}
                    className={stat.color}
                  />

                  <p className="text-neutral-400
                  text-sm mt-4">
                    {stat.title}
                  </p>

                  <h2 className="text-2xl
                  font-bold mt-2">
                    {stat.value}
                  </h2>

                </div>
              );
            })}

          </div>

          {/* Monthly Revenue Chart */}

          <div className={panelClass}>

            <h2 className="text-lg font-bold">
              Monthly Revenue
            </h2>

            <p className="text-neutral-500 text-sm mt-1 mb-6">
              Completed payments grouped by month.
            </p>

            <div className="h-72">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart data={report.monthlyRevenue}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#292929"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    stroke="#737373"
                    fontSize={12}
                    tickLine={false}
                  />

                  <YAxis
                    stroke="#737373"
                    fontSize={12}
                    tickFormatter={(value) =>
                      `₹${formatNumber(value)}`
                    }
                    width={85}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={formatMonth}
                    formatter={(value) => [
                      formatMoney(value),
                      "Revenue",
                    ]}
                  />

                  <Bar
                    dataKey="revenue"
                    fill="#a3e635"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={65}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

          {/* Payment and Membership Analytics */}

          <div className="grid xl:grid-cols-2 gap-5">

            {/* Payment Breakdown */}

            <div className={panelClass}>

              <h2 className="text-lg font-bold">
                Payment Methods
              </h2>

              <p className="text-neutral-500 text-sm mt-1 mb-4">
                Revenue distribution by payment mode.
              </p>

              {report.paymentBreakdown.length > 0 ? (

                <div className="h-72">

                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >

                    <PieChart>

                      <Pie
                        data={report.paymentBreakdown}
                        dataKey="amount"
                        nameKey="method"
                        innerRadius={60}
                        outerRadius={95}
                        paddingAngle={4}
                        stroke="none"
                      >

                        {report.paymentBreakdown.map(
                          (item, index) => (
                            <Cell
                              key={item.method}
                              fill={
                                COLORS[index % COLORS.length]
                              }
                            />
                          )
                        )}

                      </Pie>

                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value, name) => [
                          formatMoney(value),
                          formatLabel(name).toUpperCase(),
                        ]}
                      />

                      <Legend
                        formatter={(value) =>
                          formatLabel(value).toUpperCase()
                        }
                      />

                    </PieChart>

                  </ResponsiveContainer>

                </div>

              ) : (

                <p className="py-24 text-center
                text-neutral-500">
                  No completed payments in this period.
                </p>

              )}

            </div>

            {/* Membership Sales */}

            <div className={panelClass}>

              <h2 className="text-lg font-bold">
                Membership Sales
              </h2>

              <p className="text-neutral-500 text-sm mt-1 mb-6">
                Most purchased membership packages.
              </p>

              {report.membershipSales.length > 0 ? (

                <div className="space-y-5">

                  {report.membershipSales.map((item, index) => (

                    <div key={item.plan}>

                      <div className="flex justify-between
                      items-center gap-4 text-sm mb-2">

                        <span className="break-words">
                          {item.plan}
                        </span>

                        <span className="text-neutral-400 shrink-0">
                          {item.sales} sold
                        </span>

                      </div>

                      <div className="h-2.5 bg-neutral-800
                      rounded-full overflow-hidden">

                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${
                              summary.membershipSales
                                ? item.sales /
                                  summary.membershipSales * 100
                                : 0
                            }%`,

                            backgroundColor:
                              COLORS[index % COLORS.length],
                          }}
                        />

                      </div>

                      <p className="text-neutral-500 text-xs mt-2">
                        Package value: {formatMoney(item.totalValue)}
                      </p>

                    </div>

                  ))}

                </div>

              ) : (

                <p className="py-24 text-center
                text-neutral-500">
                  No membership sales in this period.
                </p>

              )}

            </div>

          </div>

          {/* Attendance Trend */}

          <div className={panelClass}>

            <h2 className="text-lg font-bold">
              Attendance Trend
            </h2>

            <p className="text-neutral-500 text-sm mt-1 mb-6">
              Daily gym check-ins throughout the selected period.
            </p>

            <div className="h-72">

              <ResponsiveContainer width="100%" height="100%">

                <LineChart data={report.attendanceTrend}>

                  <CartesianGrid
                    stroke="#292929"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDay}
                    stroke="#737373"
                    fontSize={11}
                    minTickGap={35}
                  />

                  <YAxis
                    stroke="#737373"
                    fontSize={12}
                    allowDecimals={false}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={formatDay}
                    formatter={(value) => [
                      value,
                      "Check-ins",
                    ]}
                  />

                  <Line
                    type="monotone"
                    dataKey="checkIns"
                    stroke="#a3e635"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          </div>

          {/* Enquiry Conversion */}

          <div className={panelClass}>

            <h2 className="text-lg font-bold">
              Enquiry Conversion
            </h2>

            <p className="text-neutral-500 text-sm mt-1 mb-6">
              Current status of enquiries received during
              the selected period.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">

              {[
                {
                  label: "Total Enquiries",
                  value: summary.totalEnquiries,
                },
                {
                  label: "Converted Members",
                  value: summary.convertedEnquiries,
                },
                {
                  label: "Conversion Rate",
                  value: `${summary.conversionRate}%`,
                },
              ].map((item) => (

                <div
                  key={item.label}
                  className="bg-neutral-950 border
                  border-white/5 rounded-xl p-5"
                >

                  <p className="text-neutral-500 text-sm">
                    {item.label}
                  </p>

                  <h3 className="text-3xl font-bold
                  text-lime-400 mt-2">
                    {item.value}
                  </h3>

                </div>

              ))}

            </div>

            <div className="space-y-5">

              {report.enquiryBreakdown.map((item, index) => {

                const percentage = summary.totalEnquiries
                  ? item.count / summary.totalEnquiries * 100
                  : 0;

                return (
                  <div key={item.status}>

                    <div className="flex justify-between
                    text-sm mb-2">

                      <span className="capitalize">
                        {formatLabel(item.status)}
                      </span>

                      <span className="text-neutral-400">
                        {item.count} ({percentage.toFixed(1)}%)
                      </span>

                    </div>

                    <div className="h-2.5 bg-neutral-800
                    rounded-full overflow-hidden">

                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor:
                            COLORS[index % COLORS.length],
                        }}
                      />

                    </div>

                  </div>
                );
              })}

              {report.enquiryBreakdown.length === 0 && (
                <p className="text-neutral-500 text-sm">
                  No enquiries received in this period.
                </p>
              )}

            </div>

          </div>

          {/* Membership Sales Table */}

          <div className={`${panelClass} overflow-hidden`}>

            <h2 className="text-lg font-bold mb-5">
              Package-wise Sales Report
            </h2>

            <div className="overflow-x-auto">

              <table className="w-full text-left
              whitespace-nowrap text-sm">

                <thead className="text-neutral-400
                border-b border-white/10">

                  <tr>

                    {[
                      "Membership Plan",
                      "Units Sold",
                      "Package Value",
                      "Discount Granted",
                    ].map((heading) => (

                      <th
                        key={heading}
                        className="px-4 py-4 font-medium"
                      >
                        {heading}
                      </th>

                    ))}

                  </tr>

                </thead>

                <tbody className="divide-y divide-white/5">

                  {report.membershipSales.map((item) => (

                    <tr key={item.plan}>

                      <td className="px-4 py-4">
                        {item.plan}
                      </td>

                      <td className="px-4 py-4">
                        {item.sales}
                      </td>

                      <td className="px-4 py-4 text-lime-400">
                        {formatMoney(item.totalValue)}
                      </td>

                      <td className="px-4 py-4 text-orange-400">
                        {formatMoney(item.totalDiscount)}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

              {report.membershipSales.length === 0 && (
                <p className="py-12 text-center
                text-neutral-500">
                  No sales records available.
                </p>
              )}

            </div>

          </div>

          <p className="text-xs text-neutral-500 text-center">
            Report period: {formatDay(period.from)} to{" "}
            {formatDay(period.to)} · All amounts in INR
          </p>

        </>

      )}

    </div>
  );
}

export default Reports;