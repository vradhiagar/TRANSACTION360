
"use client";
import { useEffect, useMemo, useState } from "react";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  bulkDeleteTransactions,
  getTransactionSummary,
} from "@/lib/api";
import {
  LayoutDashboard, ArrowLeftRight, Activity, ChartNoAxesCombined,
  Users, Settings, Bell, Search, Plus, Download, CalendarDays,
  ArrowUpRight, ArrowDownRight,ArrowDownLeft, CheckCircle2, Clock3, XCircle,
  Wallet, CreditCard, TrendingUp, Menu, X, ChevronDown,
  MoreHorizontal, ShieldCheck, Eye
} from "lucide-react";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  BarChart, Bar
} from "recharts";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Transactions", icon: ArrowLeftRight },
  { name: "Monitoring", icon: Activity },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Customers", icon: Users },
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


function convertTransaction(item) {
  return {
    dbId: item.id,
    id: item.transaction_id,
    customer: item.customer_name,
    mobile: item.mobile_number,
    type: item.service_type,
    transactionType: item.transaction_type,
    amount: Number(item.amount),
    status:
      item.status === "SUCCESS"
        ? "Success"
        : item.status === "FAILED"
        ? "Failed"
        : "Pending",
    remark: item.remark,
    date: formatDate(item.created_at),
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

function StatusBadge({ status }) {
  const styles = {
    Success: "success",
    Pending: "pending",
    Failed: "failed",
  };

  const icons = {
    Success: CheckCircle2,
    Pending: Clock3,
    Failed: XCircle,
  };

  const Icon = icons[status] || Clock3;

  return (
    <span className={`status-badge ${styles[status] || "pending"}`}>
      <Icon size={13} />
      {status}
    </span>
  );
}

function MetricCard({ title, value, change, icon: Icon, color, note }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span className="metric-title">{title}</span>
        <div className={`metric-icon ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-bottom">
        <span className="metric-note">{note}</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [transactionTypeFilter, setTransactionTypeFilter] = useState("ALL");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("ALL");
  const [period, setPeriod] = useState("Last 7 days");
  const [showModal, setShowModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [form, setForm] = useState({
  customer: "",
  mobile: "",
  type: "UPI",
  transactionType: "DEBIT",
  amount: "",
  status: "SUCCESS",
  remark: "",
});
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setApiError("");

        const data = await getTransactions();

        if (active) {
          setTransactions(data.map(convertTransaction));
        }

        try {
          const summaryData = await getTransactionSummary();

          if (active) {
            setSummary(summaryData);
          }
        } catch (error) {
          if (active) {
            setApiError(error.message);
          }
        }
      } catch (error) {
        if (active) {
          setApiError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
          setSummaryLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);
  
  
  const chartData = useMemo(() => {
    const numberOfDays =
      period === "Last 30 days"
        ? 30
        : period === "Last 90 days"
        ? 90
        : 7;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];

    for (let i = numberOfDays - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const dateKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      days.push({
        dateKey,
        day:
          numberOfDays === 7
            ? date.toLocaleDateString("en-IN", { weekday: "short" })
            : date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
              }),
        volume: 0,
        count: 0,
      });
    }

    const dailyData = Object.fromEntries(
      days.map((day) => [day.dateKey, day])
    );

    transactions.forEach((item) => {
      if (!item.createdAt) return;

      const date = new Date(item.createdAt);

      const dateKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      if (dailyData[dateKey]) {
        dailyData[dateKey].volume += Number(item.amount);
        dailyData[dateKey].count += 1;
      }
    });

    return days;
  }, [transactions, period]);


  const totalVolume = Number(
    summary?.total_requested_amount ?? 0
  );

  const successful = Number(
    summary?.successful_transactions ?? 0
  );

  const pending = Number(
    summary?.pending_transactions ?? 0
  );

  const failed = Number(
    summary?.failed_transactions ?? 0
  );

  const filteredTransactions = useMemo(() => {
    const query = search.toLowerCase();

    return transactions.filter((item) => {
      const matchesSearch = [
        item.id,
        item.customer,
        item.mobile,
        item.type,
        item.status,
        item.transactionType,
        item.amount,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "ALL" ||
        item.status.toUpperCase() === statusFilter;

      const matchesTransactionType =
        transactionTypeFilter === "ALL" ||
        item.transactionType === transactionTypeFilter;

      const matchesServiceType =
        serviceTypeFilter === "ALL" ||
        item.type === serviceTypeFilter;

      const transactionDate = item.createdAt
        ? (() => {
          const date = new Date(item.createdAt);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");

          return `${year}-${month}-${day}`;
        })()
      : "";

      const matchesStartDate =
        !startDate || transactionDate >= startDate;

      const matchesEndDate =
        !endDate || transactionDate <= endDate;

      const matchesMinAmount =
        minAmount === "" || Number(item.amount) >= Number(minAmount);

      const matchesMaxAmount =
        maxAmount === "" || Number(item.amount) <= Number(maxAmount);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesTransactionType &&
        matchesServiceType &&
        matchesStartDate &&
        matchesEndDate &&
        matchesMinAmount &&
        matchesMaxAmount
      );
    });
  }, [
    transactions,
    search,
    statusFilter,
    transactionTypeFilter,
    serviceTypeFilter,
    startDate,
    endDate,
    minAmount,
    maxAmount,
  ]);

  useEffect(() => {
    const visibleIds = new Set(
      filteredTransactions.map((item) => item.id)
    );

    setSelectedIds((previous) =>
      previous.filter((id) => visibleIds.has(id))
    );
  }, [filteredTransactions]);
  

async function addTransaction(e) {
  e.preventDefault();
  setApiError("");
  setSuccessMessage("");

  const customerName = form.customer.trim();
  const mobileNumber = form.mobile.trim();
  const amount = Number(form.amount);

  if (!customerName) {
    setApiError("Please enter the customer name.");
    return;
  }

  if (!/^\+?\d{10,15}$/.test(mobileNumber)) {
    setApiError("Enter a valid mobile number (10–15 digits).");
    return;
  }

  if (!form.amount || !Number.isFinite(amount) || amount <= 0) {
    setApiError("Enter a valid amount greater than zero.");
    return;
  }

  if (!["CREDIT", "DEBIT"].includes(form.transactionType)) {
    setApiError("Select a valid transaction type.");
    return;
  }

  if (!["DMT", "AEPS", "BBPS", "UPI"].includes(form.type)) {
    setApiError("Select a valid service type.");
    return;
  }

  if (!["SUCCESS", "FAILED", "PENDING"].includes(form.status)) {
    setApiError("Select a valid transaction status.");
    return;
  }

  const newTransaction = {
    transaction_id: `TXN-${Date.now()}`,
    customer_name: customerName,
    mobile_number: mobileNumber,
    amount,
    transaction_type: form.transactionType,
    service_type: form.type,
    status: form.status,
    remark: form.remark.trim() || null,
  };

  try {
    const saved = await createTransaction(newTransaction);
    setSuccessMessage("Transaction created successfully!");

    setTransactions((previous) => [
      convertTransaction(saved),
      ...previous,
    ]);

    try {
      const updatedSummary = await getTransactionSummary();
      setSummary(updatedSummary);
    } catch (error) {
      setApiError(
        "Transaction saved, but dashboard summary could not refresh. Please reload the page."
      );
    }

    setForm({
      customer: "",
      mobile: "",
      type: "UPI",
      transactionType: "DEBIT",
      amount: "",
      status: "SUCCESS",
      remark: "",
    });

    setShowModal(false);
  } catch (error) {
    setSuccessMessage("");
    setApiError(error.message);
  }
}



async function editTransaction(e) {
  e.preventDefault();
  setApiError("");
  setSuccessMessage("");

  const customerName = form.customer.trim();
  const mobileNumber = form.mobile.trim();
  const amount = Number(form.amount);

  if (!customerName) {
    setApiError("Please enter the customer name.");
    return;
  }

  if (!/^\+?\d{10,15}$/.test(mobileNumber)) {
    setApiError("Enter a valid mobile number (10–15 digits).");
    return;
  }

  if (!form.amount || !Number.isFinite(amount) || amount <= 0) {
    setApiError("Enter a valid amount greater than zero.");
    return;
  }

  if (!["CREDIT", "DEBIT"].includes(form.transactionType)) {
    setApiError("Select a valid transaction type.");
    return;
  }

  if (!["DMT", "AEPS", "BBPS", "UPI"].includes(form.type)) {
    setApiError("Select a valid service type.");
    return;
  }

  if (!["SUCCESS", "FAILED", "PENDING"].includes(form.status)) {
    setApiError("Select a valid transaction status.");
    return;
  }

  const updates = {
    customer_name: customerName,
    mobile_number: mobileNumber,
    amount,
    transaction_type: form.transactionType,
    service_type: form.type,
    status: form.status,
    remark: form.remark.trim() || null,
  };

  try {
    const updated = await updateTransaction(
      editingTransaction.id,
      updates
    );
    setSuccessMessage("Transaction updated successfully!");

    setTransactions((previous) =>
      previous.map((item) =>
        item.id === editingTransaction.id
          ? convertTransaction(updated)
          : item
      )
    );

    try {
      const updatedSummary = await getTransactionSummary();
      setSummary(updatedSummary);
    } catch (error) {
      setApiError(
        "Transaction saved, but dashboard summary could not refresh. Please reload the page."
      );
    }

    setEditingTransaction(null);
    setShowModal(false);
  } catch (error) {
    setSuccessMessage("");
    setApiError(error.message);
  }
}


function openEditTransaction(item) {
  setEditingTransaction(item);

  setForm({
    customer: item.customer,
    mobile: item.mobile,
    type: item.type,
    transactionType: item.transactionType,
    amount: String(item.amount),
    status:
      item.status === "Success"
        ? "SUCCESS"
        : item.status === "Failed"
        ? "FAILED"
        : "PENDING",
    remark: item.remark || "",
  });

  setShowModal(true);
}


async function removeTransaction(transactionId) {
  const confirmed = window.confirm(
    `Are you sure you want to delete transaction ${transactionId}?`
  );

  if (!confirmed) return;
  setApiError("");
  setSuccessMessage("");

  try {
    await deleteTransaction(transactionId);
    setSuccessMessage("Transaction deleted successfully!");

    setTransactions((previous) =>
      previous.filter((item) => item.id !== transactionId)
    );

    setSelectedIds((previous) =>
      previous.filter((id) => id !== transactionId)
    );

    try {
      const updatedSummary = await getTransactionSummary();
      setSummary(updatedSummary);
    } catch (error) {
      setApiError(
        "Transaction saved, but dashboard summary could not refresh. Please reload the page."
      );
    }
  } catch (error) {
    setApiError(error.message);
  }
}


async function handleBulkDelete() {
  if (selectedIds.length === 0) {
    alert("Please select at least one transaction.");
    return;
  }

  const confirmed = window.confirm(
    `Delete ${selectedIds.length} selected transactions?`
  );

  if (!confirmed) return;
  setApiError("");
  setSuccessMessage("");

  try {
    await bulkDeleteTransactions(selectedIds);
    setSuccessMessage(
      `${selectedIds.length} transactions deleted successfully!`
    );

    setTransactions((previous) =>
      previous.filter((item) => !selectedIds.includes(item.id))
    );

    setSelectedIds([]);

    try {
      const updatedSummary = await getTransactionSummary();
      setSummary(updatedSummary);
    } catch (error) {
      setApiError(
        "Transaction saved, but dashboard summary could not refresh. Please reload the page."
      );
    }
  } catch (error) {
    setApiError(error.message);
  }
}



  function exportCSV() {
    const headers = [
      "Transaction ID",
      "Customer Name",
      "Mobile Number",
      "Transaction Type",
      "Service Type",
      "Amount",
      "Status",
      "Remark",
      "Created At",
      "Updated At",
    ];

    const rows = filteredTransactions.map((item) => [
      item.id,
      item.customer,
      item.mobile,
      item.transactionType,
      item.type,
      item.amount,
      item.status,
      item.remark,
      item.createdAt,
      item.updatedAt,
    ]);

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      // Protect spreadsheet users from formula injection.
      if (/^[\s]*[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    // UTF-8 BOM helps spreadsheet applications read the file correctly.
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `transaction360-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }


  const pageDescriptions = {
    Dashboard: "Monitor your financial operations at a glance.",
    Transactions: "View and manage all transaction records.",
    Monitoring: "Track transaction statuses and exceptions.",
    Analytics: "Explore transaction activity and performance.",
    Customers: "View your customer transaction records.",
    Settings: "Manage your platform preferences.",
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo"><Wallet size={22} /></div>
          <div>
            <div className="brand-name">Transaction<span>360</span></div>
            <div className="brand-caption">FINANCIAL OPERATIONS</div>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">T</div>
          <div className="workspace-text">
            <strong>Transaction360</strong>
            <span>Demo workspace</span>
          </div>
          <ChevronDown size={15} className="muted-icon" />
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activePage === name ? "active" : ""}`}
              onClick={() => {
                setActivePage(name);
                setMobileMenu(false);
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
              {name === "Monitoring" && (
                <span className="nav-count">{pending}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="nav-label admin-label">ADMINISTRATION</div>
        <button
          className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
          onClick={() => setActivePage("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-bottom">
          <div className="security-card">
            <ShieldCheck size={20} />
            <div>
              <strong>Demo environment</strong>
              <span>Using sample data only</span>
            </div>
          </div>
          <div className="profile">
            <div className="profile-avatar">VA</div>
            <div className="profile-info">
              <strong>Administrator</strong>
              <span>Demo account</span>
            </div>
            <MoreHorizontal size={19} className="muted-icon" />
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-button" onClick={() => setMobileMenu(true)}>
              <Menu size={21} />
            </button>
            <div className="breadcrumb">
              Workspace <span>/</span> <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="environment-label">
              <span className="live-dot" /> DEMO ENVIRONMENT
            </div>
            <button className="icon-button notification-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>
            <div className="top-profile">VA</div>
          </div>
        </header>

        <div className="page-container">
          <section className="page-heading">
            <div>
              <div className="eyebrow">OVERVIEW</div>
              <h1>{activePage}</h1>
              <p>{pageDescriptions[activePage]}</p>
            </div>
            <div className="heading-actions">
              <button
                className="primary-button"
                onClick={handleBulkDelete}
                disabled={selectedIds.length === 0}
              >
                <XCircle size={17} />
                Delete Selected ({selectedIds.length})
              </button>
              <button className="secondary-button" onClick={exportCSV}>
                <Download size={16} /> Export
              </button>
              <button
                className="primary-button"
                onClick={() => {
                  setEditingTransaction(null);
                  setForm({
                    customer: "",
                    mobile: "",
                    type: "UPI",
                    transactionType: "DEBIT",
                    amount: "",
                    status: "SUCCESS",
                    remark: "",
                  });
                  setShowModal(true);
                }}
              >
                <Plus size={17} /> Add transaction
              </button>
            </div>
          </section>
          {successMessage && (
            <div
              role="status"
              style={{
                marginBottom: 16,
                padding: 12,
                borderRadius: 8,
                background: "#153b2c",
                color: "#86efac",
                border: "1px solid #246b49",
              }}
            >
              {successMessage}
            </div>
          )}

{loading && (
  <p style={{ color: "#8290A5", marginBottom: 16 }}>
    Loading transactions from database...
  </p>
)}
          <section className="metrics-grid">
            <MetricCard
              title="Total transactions"
              value={Number(summary?.total_transactions ?? 0).toLocaleString("en-IN")}
              note="All recorded transactions"
              icon={ArrowLeftRight}
              color="blue"
            />

            <MetricCard
              title="Total transaction volume"
              value={money(summary?.total_requested_amount ?? 0)}
              note="Total requested amount"
              icon={Wallet}
              color="purple"
            />

            <MetricCard
              title="Successful transactions"
              value={Number(summary?.successful_transactions ?? 0).toLocaleString("en-IN")}
              note={`${summary?.success_percentage ?? 0}% success rate`}
              icon={CheckCircle2}
              color="green"
            />

            <MetricCard
              title="Pending transactions"
              value={Number(summary?.pending_transactions ?? 0).toLocaleString("en-IN")}
              note={`${summary?.pending_percentage ?? 0}% pending rate`}
              icon={Clock3}
              color="orange"
            />
          </section>

          <section className="charts-grid">
            <div className="panel activity-panel">
              <div className="panel-header">
                <div>
                  <h2>Transaction activity</h2>
                  <p>Transaction volume over time</p>
                </div>
                <select
                  className="period-select"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>

              <div className="chart-legend">
                <span><i className="legend-dot blue-dot" /> Transaction volume</span>
              </div>

              <div className="activity-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData.length ? chartData : [{ day: "No data", volume: 0, count: 0 }]}>
                    <defs>
                      <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#548BFA" stopOpacity={0.27} />
                        <stop offset="100%" stopColor="#548BFA" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#263348" strokeDasharray="4 5" vertical={false} />
                    <XAxis dataKey="day" stroke="#8290A5" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis stroke="#8290A5" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip
                      contentStyle={{ background: "#172438", border: "1px solid #33445d", borderRadius: 10, color: "#fff" }}
                      formatter={(value) => [money(value), "Volume"]}
                    />
                    <Area type="monotone" dataKey="volume" stroke="#548BFA" strokeWidth={2.5} fill="url(#volumeGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel status-panel">
              <div className="panel-header">
                <div>
                  <h2>Transaction status</h2>
                  <p>Current transaction distribution</p>
                </div>
                <button className="more-button" aria-label="More options">
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <div className="status-chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Success", value: successful, color: "#27C58B" },
                        { name: "Pending", value: pending, color: "#F5A742" },
                        { name: "Failed", value: failed, color: "#F06C76" },
                      ]}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={88}
                      paddingAngle={5}
                      stroke="none"
                    >
                      {[
                        { color: "#27C58B" },
                        { color: "#F5A742" },
                        { color: "#F06C76" },
                      ].map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#172438", border: "1px solid #33445d", borderRadius: 10, color: "#fff" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{transactions.length}</strong>
                  <span>Total</span>
                </div>
              </div>

              <div className="status-legend">
                <div><span className="status-dot success-dot" /> Successful <strong>{successful}</strong></div>
                <div><span className="status-dot pending-dot" /> Pending <strong>{pending}</strong></div>
                <div><span className="status-dot failed-dot" /> Failed <strong>{failed}</strong></div>
              </div>
            </div>
          </section>
          
          
          <section className="panel" style={{ marginBottom: "24px" }}>
            <div className="panel-header">
              <div>
                <h2>Service-wise Transaction Analysis</h2>
                <p>Transaction volume across different services</p>
              </div>
            </div>

            <div className="activity-chart" style={{ height: "300px" }}>
              <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={
                  summary?.service_wise_summary?.length
                    ? summary.service_wise_summary
                    : [{ service_type: "No data", amount: 0, count: 0 }]
                }
                margin={{ top: 15, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#263348"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="service_type"
                  stroke="#8290A5"
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  stroke="#8290A5"
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value / 1000}k`}
                />

                <Tooltip
                  contentStyle={{
                    background: "#172438",
                    border: "1px solid #33445d",
                    borderRadius: 10,
                    color: "#fff",
                  }}
                  formatter={(value, name) => [
                    name === "amount" ? money(value) : value,
                    name === "amount" ? "Transaction Volume" : "Transactions",
                  ]}
                />

                <Bar
                  dataKey="amount"
                  name="amount"
                  fill="#548BFA"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={65}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

          
          {/* DETAILED TRANSACTION ANALYTICS */}
          <section className="panel" style={{ marginBottom: "24px", padding: "24px" }}>
            <div className="panel-header">
              <div>
                <h2>Detailed Transaction Analytics</h2>
                <p>Complete financial performance and transaction insights</p>
              </div>
            </div>

            <div className="metrics-grid">
              <MetricCard
                title="Successful amount"
                value={money(summary?.total_successful_amount ?? 0)}
                note="Total successful transactions"
                icon={CheckCircle2}
                color="green"
              />
              <MetricCard
                title="Failed amount"
                value={money(summary?.total_failed_amount ?? 0)}
                note="Total failed transactions"
                icon={XCircle}
                color="orange"
              />
              <MetricCard
                title="Pending amount"
                value={money(summary?.total_pending_amount ?? 0)}
                note="Awaiting completion"
                icon={Clock3}
                color="purple"
              />
              <MetricCard
                title="Failure percentage"
                value={`${summary?.failure_percentage ?? 0}%`}
                note="Failed transaction rate"
                icon={Activity}
                color="blue"
              />
              <MetricCard
                title="Successful credit"
                value={money(summary?.total_successful_credit_amount ?? 0)}
                note="Successful credit amount"
                icon={ArrowDownLeft}
                color="green"
              />
              <MetricCard
                title="Successful debit"
                value={money(summary?.total_successful_debit_amount ?? 0)}
                note="Successful debit amount"
                icon={ArrowUpRight}
                color="orange"
              />
              <MetricCard
                title="Net successful amount"
                value={money(summary?.net_successful_transaction_amount ?? 0)}
                note="Successful credits minus debits"
                icon={Wallet}
                color="blue"
              />
              <MetricCard
                title="Average amount"
                value={money(summary?.average_transaction_amount ?? 0)}
                note="Average transaction value"
                icon={Activity}
                color="purple"
              />
              <MetricCard
                title="Highest amount"
                value={money(summary?.highest_transaction_amount ?? 0)}
                note="Largest transaction"
                icon={ArrowUpRight}
                color="green"
              />
              <MetricCard
                title="Lowest amount"
                value={money(summary?.lowest_transaction_amount ?? 0)}
                note="Smallest transaction"
                icon={ArrowDownLeft}
                color="orange"
              />
            </div>

            <div style={{ marginTop: "28px" }}>
              <h3 style={{ marginBottom: "14px" }}>Transaction percentages</h3>
              <div className="status-legend">
                <div>
                  Successful
                  <strong>{summary?.success_percentage ?? 0}%</strong>
                </div>
                <div>
                  Failed
                  <strong>{summary?.failure_percentage ?? 0}%</strong>
                </div>
                <div>
                  Pending
                  <strong>{summary?.pending_percentage ?? 0}%</strong>
                </div>
              </div>
            </div>

            <div style={{ marginTop: "28px" }}>
              <h3>Duplicate Transaction IDs</h3>
              <p style={{ color: "#8290A5", marginTop: "8px" }}>
                Transaction IDs appearing more than once.
              </p>

              {summary?.duplicate_transaction_ids?.length > 0 ? (
                <div style={{ marginTop: "12px" }}>
                  {summary.duplicate_transaction_ids.map((id, index) => (
                    <div
                      key={`${id}-${index}`}
                      style={{
                        padding: "12px",
                        marginBottom: "8px",
                        borderRadius: "8px",
                        background: "#35252b",
                        color: "#FCA5A5",
                      }}
                    >
                      Duplicate ID: {typeof id === "object" ? id.transaction_id : id}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "#27C58B", marginTop: "12px" }}>
                  No duplicate transaction IDs detected.
                </p>
              )}
            </div>

            <div style={{ marginTop: "28px" }}>
              <h3>Service-wise Summary</h3>
              <div className="table-scroll">
                <table className="transaction-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Transactions</th>
                      <th>Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(summary?.service_wise_summary ?? []).map((item) => (
                      <tr key={item.service_type}>
                        <td>{item.service_type}</td>
                        <td>{item.count}</td>
                        <td>{money(item.amount)}</td>
                      </tr>
                    ))}
                    {(!summary?.service_wise_summary?.length) && (
                      <tr><td colSpan="3">No service data available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ marginTop: "28px" }}>
              <h3>Status-wise Summary</h3>
              <div className="table-scroll">
                <table className="transaction-table">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Transactions</th>
                      <th>Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(summary?.status_wise_summary ?? []).map((item) => (
                      <tr key={item.status}>
                        <td>{item.status}</td>
                        <td>{item.count}</td>
                        <td>{money(item.amount)}</td>
                      </tr>
                    ))}
                    {(!summary?.status_wise_summary?.length) && (
                      <tr><td colSpan="3">No status data available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
          {/* END DETAILED TRANSACTION ANALYTICS */}

          <section className="panel transactions-panel">
            <div className="panel-header transactions-header">
              <div>
                <h2>Recent transactions</h2>
                <p>Review and manage your latest transactions</p>
              </div>
              <button className="view-all-button" onClick={() => setActivePage("Transactions")}>
                View all <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="table-toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transactions..."
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="filter-button"
              >
                <option value="ALL">All Status</option>
                <option value="SUCCESS">Success</option>
                <option value="FAILED">Failed</option>
                <option value="PENDING">Pending</option>
              </select>

              <select
                value={transactionTypeFilter}
                onChange={(e) => setTransactionTypeFilter(e.target.value)}
                className="filter-button"
              >
                <option value="ALL">All Types</option>
                <option value="CREDIT">Credit</option>
                <option value="DEBIT">Debit</option>
              </select>

              <select
                value={serviceTypeFilter}
                onChange={(e) => setServiceTypeFilter(e.target.value)}
                className="filter-button"
              >
                <option value="ALL">All Services</option>
                <option value="UPI">UPI</option>
                <option value="DMT">DMT</option>
                <option value="AEPS">AEPS</option>
                <option value="BBPS">BBPS</option>
              </select>

              <input
                type="number"
                placeholder="Min amount"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                className="filter-button"
              />

              <input
                type="number"
                placeholder="Max amount"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                className="filter-button"
              />

              <button
                className="filter-button"
                onClick={() => setShowDatePicker(!showDatePicker)}
              >
                <CalendarDays size={16} />
                Date range
              </button>
              {showDatePicker && (
                <div className="date-picker-popup">

                  <label>Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />

                  <label>End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                  />

                  <button onClick={() => setShowDatePicker(false)}>
                    Apply
                  </button>

                  <button
                    onClick={() => {
                      setStartDate("");
                      setEndDate("");
                      setShowDatePicker(false);
                    }}
                  >
                    Clear
                  </button>

                </div>
              )}
            </div>

            <div className="table-scroll">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>SELECT</th>
                    <th>TRANSACTION ID</th>
                    <th>CUSTOMER</th>
                    <th>SERVICE</th>
                    <th>AMOUNT</th>
                    <th>DATE</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((item) => (
                    <tr key={item.dbId}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={(e) => {
                            setSelectedIds((previous) =>
                              e.target.checked
                                ? [...previous, item.id]
                                : previous.filter((id) => id !== item.id)
                            );
                          }}
                        />
                      </td>
                      <td><span className="transaction-id">{item.id}</span></td>
                      <td><span className="customer-name">{item.customer}</span></td>
                      <td><span className="service-tag">{item.type}</span></td>
                      <td><strong className="amount">{money(item.amount)}</strong></td>
                      <td className="date-cell">{item.date}</td>
                      <td><StatusBadge status={item.status} /></td>
                      <td>
                        <button
                          className="row-action"
                          aria-label={`View ${item.id}`}
                          onClick={() => setSelectedTransaction(item)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="row-action"
                          aria-label={`Edit ${item.id}`}
                          onClick={() => openEditTransaction(item)}
                        >
                          <Settings size={16} />
                        </button>

                        <button
                          className="row-action"
                          aria-label={`Delete ${item.id}`}
                          onClick={() => removeTransaction(item.id)}
                        >
                          <XCircle size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td colSpan="7" className="empty-state">
                        {transactions.length === 0
                          ? "No transactions available. Add your first transaction to get started."
                          : "No matching transactions found. Try changing your search or filters."}
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

            <div className="table-footer">
              Showing <strong>{filteredTransactions.length}</strong> of <strong>{Number(summary?.total_transactions ?? 0)}</strong> transactions
              <span>PostgreSQL database · Demo environment</span>
            </div>
          </section>

          <footer className="page-footer">
            <span>© 2026 Transaction360. Financial operations platform.</span>
            <span><ShieldCheck size={14} /> Demo environment · No live financial connections</span>
          </footer>
        </div>
      </main>
      
      {selectedTransaction && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="transaction-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>Transaction Details</h2>
                <p>Complete transaction information</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setSelectedTransaction(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="details-content">
              <div className="detail-highlight">
                <span>Transaction Amount</span>
                <h2>{money(selectedTransaction.amount)}</h2>
                <StatusBadge status={selectedTransaction.status} />
              </div>

              <h3>Transaction Information</h3>

              <p>
                <strong>Transaction ID:</strong>
                {selectedTransaction.id}
              </p>

              <p>
                <strong>Transaction Type:</strong>
                {selectedTransaction.transactionType}
              </p>

              <p>
                <strong>Service Type:</strong>
                {selectedTransaction.type}
              </p>

              <h3>Customer Information</h3>

              <p>
                <strong>Customer Name:</strong>
                {selectedTransaction.customer}
              </p>

              <p>
                <strong>Mobile Number:</strong>
                {selectedTransaction.mobile || "Not provided"}
              </p>

              <h3>Additional Information</h3>

              <p>
                <strong>Remark:</strong>
                {selectedTransaction.remark || "No remark"}
              </p>

              <p>
                <strong>Created At:</strong>
                {selectedTransaction.createdAt
                  ? formatDate(selectedTransaction.createdAt)
                  : selectedTransaction.date}
              </p>

              <p>
                <strong>Last Updated:</strong>
                {selectedTransaction.updatedAt
                  ? formatDate(selectedTransaction.updatedAt)
                  : "Not available"}
              </p>
            </div>

            <div className="modal-actions">
              <button
                className="secondary-button"
                onClick={() => setSelectedTransaction(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="transaction-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>{editingTransaction ? "Edit transaction" : "Add transaction"}</h2>
                <p>
                  {editingTransaction
                    ? "Update the transaction information."
                    : "Create a new transaction record."}
                </p>
              </div>
              <button className="icon-button" onClick={() => setShowModal(false)}>
                <X size={19} />
              </button>
            </div>

            <form onSubmit={editingTransaction ? editTransaction : addTransaction}>
              <label>Customer name</label>
              <input
                required
                value={form.customer}
                onChange={(e) => setForm({ ...form, customer: e.target.value })}
                placeholder="Enter customer name"
              />
              
              <label>Mobile number</label>
              <input
                required
                type="tel"
                pattern="\+?[0-9]{10,15}"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="Enter mobile number"
              />

              <label>Service type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option>UPI</option>
                <option>DMT</option>
                <option>AEPS</option>
                <option>BBPS</option>
              </select>

              <label>Transaction type</label>
              <select
                value={form.transactionType}
                onChange={(e) =>
                  setForm({ ...form, transactionType: e.target.value })
                }
              >
                <option value="CREDIT">Credit</option>
                <option value="DEBIT">Debit</option>
              </select>

              <label>Amount (₹)</label>
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="Enter amount"
              />

              <label>Transaction status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="SUCCESS">Success</option>
                <option value="FAILED">Failed</option>
                <option value="PENDING">Pending</option>
              </select>

              <label>Remark</label>
              <input
                value={form.remark}
                onChange={(e) => setForm({ ...form, remark: e.target.value })}
                placeholder="Enter transaction remark"
              />

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  <Plus size={16} /> 
                  {editingTransaction ? "Update transaction" : "Save transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
