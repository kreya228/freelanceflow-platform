"use client";

import {
  Bell,
  Check,
  CheckCheck,
  LoaderCircle,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const types = [
  "Project Deadline",
  "Task Reminder",
  "Overdue Task",
  "Payment Reminder",
  "Payment Received",
  "Deliverable Update",
  "General Notification",
];
const selectClass =
  "h-10 rounded-lg border border-[#e9e8ef] bg-white px-3 text-xs text-[#55556a] outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

function relatedHref(notification) {
  if (!notification.relatedId) return "";
  if (notification.relatedModel === "Project") return `/projects/${notification.relatedId}`;
  if (notification.relatedModel === "Task") return "/tasks";
  if (notification.relatedModel === "Payment") return "/payments";
  if (notification.relatedModel === "Deliverable") {
    return `/deliverables/${notification.relatedId}`;
  }
  return "";
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function NotificationsManager() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [readFilter, setReadFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    async function loadNotifications() {
      try {
        const response = await fetch("/api/notifications");
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load notifications.");
        if (active) setNotifications(result.data.notifications);
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadNotifications();
    return () => {
      active = false;
    };
  }, []);

  const filteredNotifications = useMemo(() => {
    const term = search.trim().toLowerCase();
    return notifications.filter((item) => {
      if (typeFilter !== "All" && item.type !== typeFilter) return false;
      if (readFilter === "Unread" && item.isRead) return false;
      if (readFilter === "Read" && !item.isRead) return false;
      return !term ||
        item.title.toLowerCase().includes(term) ||
        item.message.toLowerCase().includes(term);
    });
  }, [notifications, readFilter, search, typeFilter]);

  async function markAsRead(notification) {
    if (notification.isRead) return;
    setError("");
    try {
      const response = await fetch(`/api/notifications/${notification.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update notification.");
      setNotifications((current) =>
        current.map((item) => item.id === notification.id ? result.data : item),
      );
      setNotice("Notification marked as read.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function markAllRead() {
    setError("");
    try {
      const response = await fetch("/api/notifications/mark-all-read", {
        method: "PATCH",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update notifications.");
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
      setNotice(`${result.data.modifiedCount} notification${result.data.modifiedCount === 1 ? "" : "s"} marked as read.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeNotification(notification) {
    setError("");
    try {
      const response = await fetch(`/api/notifications/${notification.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to delete notification.");
      setNotifications((current) =>
        current.filter((item) => item.id !== notification.id),
      );
      setNotice("Notification deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-violet-600">
            <Bell size={17} />
            <span className="text-[11px] font-semibold uppercase tracking-wide">Workspace updates</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#242238]">
            Notifications
          </h1>
          <p className="mt-1.5 text-[13px] text-[#85869a]">
            Stay up to date on deadlines, tasks, payments, and deliverables.
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e7e5ef] bg-white px-3.5 text-xs font-semibold text-[#55556a] transition hover:border-violet-200 hover:text-violet-700 disabled:opacity-50"
          disabled={!unreadCount}
          onClick={markAllRead}
          type="button"
        >
          <CheckCheck size={15} /> Mark all as read
        </button>
      </section>

      <section className="card space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0a0ae]" size={15} />
            <input
              className="h-10 w-full rounded-lg border border-[#e9e8ef] bg-white pl-9 pr-3 text-xs text-[#55556a] outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search notifications"
              value={search}
            />
          </label>
          <select
            aria-label="Filter by notification type"
            className={selectClass}
            onChange={(event) => setTypeFilter(event.target.value)}
            value={typeFilter}
          >
            <option value="All">All types</option>
            {types.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <select
            aria-label="Filter by read status"
            className={selectClass}
            onChange={(event) => setReadFilter(event.target.value)}
            value={readFilter}
          >
            <option value="All">All statuses</option>
            <option value="Unread">Unread</option>
            <option value="Read">Read</option>
          </select>
        </div>

        {error && (
          <p className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs text-rose-700" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700" role="status">
            {notice}
          </p>
        )}

        {loading ? (
          <div className="flex min-h-48 items-center justify-center text-violet-600">
            <LoaderCircle className="animate-spin" size={22} />
          </div>
        ) : filteredNotifications.length ? (
          <ul className="divide-y divide-[#f1f0f5]">
            {filteredNotifications.map((item) => {
              const href = relatedHref(item);
              return (
                <li
                  className={`flex gap-3 rounded-lg px-3 py-4 sm:gap-4 ${item.isRead ? "bg-white" : "bg-violet-50/50"}`}
                  key={item.id}
                >
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.isRead ? "bg-[#d5d4dc]" : "bg-violet-500"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#343349]">{item.title}</h2>
                      <span className="rounded-full bg-[#f0eff5] px-2 py-0.5 text-[9px] font-medium text-[#77788b]">
                        {item.type}
                      </span>
                      {!item.isRead && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[9px] font-semibold text-violet-700">
                          Unread
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-[#77788b]">{item.message}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <time className="text-[10px] text-[#a0a0ae]" dateTime={item.createdAt}>
                        {formatDate(item.createdAt)}
                      </time>
                      {href && (
                        <Link className="text-[10px] font-semibold text-violet-600 hover:text-violet-800" href={href}>
                          View related item
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-start gap-1">
                    {!item.isRead && (
                      <button
                        aria-label="Mark as read"
                        className="rounded-lg p-2 text-[#88889a] hover:bg-violet-100 hover:text-violet-700"
                        onClick={() => markAsRead(item)}
                        type="button"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    <button
                      aria-label="Delete notification"
                      className="rounded-lg p-2 text-[#a0a0ae] hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => removeNotification(item)}
                      type="button"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex min-h-48 flex-col items-center justify-center text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-50 text-violet-500">
              <Bell size={19} />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#55556a]">
              {notifications.length ? "No notifications match these filters" : "You're all caught up"}
            </p>
            <p className="mt-1 text-xs text-[#9999a9]">
              {notifications.length ? "Try changing the search or filters." : "New updates will appear here."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
