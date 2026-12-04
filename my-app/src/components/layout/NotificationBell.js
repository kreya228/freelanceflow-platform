"use client";

import {
  Bell,
  Check,
  CheckCheck,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

function notificationHref(notification) {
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

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const response = await fetch("/api/notifications?limit=6");
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load notifications.");
        if (active) {
          setNotifications(result.data.notifications);
          setUnreadCount(result.data.unreadCount);
          setError("");
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  async function markAllRead() {
    setError("");
    try {
      const response = await fetch("/api/notifications/mark-all-read", {
        method: "PATCH",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update notifications.");
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function markRead(id) {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update notification.");
      setNotifications((current) =>
        current.map((item) => item.id === id ? result.data : item),
      );
      setUnreadCount((count) => Math.max(count - 1, 0));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeNotification(id) {
    try {
      const response = await fetch(`/api/notifications/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to delete notification.");
      setNotifications((current) => current.filter((item) => item.id !== id));
      if (!result.data.isRead) setUnreadCount((count) => Math.max(count - 1, 0));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="relative">
      <button
        aria-expanded={open}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#77788b] transition hover:bg-[#f7f6fc] hover:text-violet-600"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full border border-white bg-violet-600 px-1 text-[9px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Recent notifications"
          className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-[#eeedf4] bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-[#f0eff5] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#323247]">Notifications</h2>
              <p className="mt-0.5 text-[10px] text-[#9999a9]">
                {unreadCount} unread
              </p>
            </div>
            <button
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-violet-600 hover:text-violet-800 disabled:opacity-50"
              disabled={!unreadCount}
              onClick={markAllRead}
              type="button"
            >
              <CheckCheck size={13} /> Mark all read
            </button>
          </div>

          {error && (
            <p className="mx-3 mt-3 rounded-md bg-rose-50 px-3 py-2 text-[10px] text-rose-700" role="alert">
              {error}
            </p>
          )}
          {loading ? (
            <div className="flex justify-center py-8 text-violet-600">
              <LoaderCircle className="animate-spin" size={18} />
            </div>
          ) : notifications.length ? (
            <ul className="max-h-[390px] divide-y divide-[#f4f3f7] overflow-y-auto">
              {notifications.map((item) => {
                const href = notificationHref(item);
                return (
                  <li
                    className={`flex gap-3 px-4 py-3 ${item.isRead ? "bg-white" : "bg-violet-50/60"}`}
                    key={item.id}
                  >
                    <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.isRead ? "bg-transparent" : "bg-violet-500"}`} />
                    <div className="min-w-0 flex-1">
                      {href ? (
                        <Link
                          className="text-xs font-semibold text-[#39384d] hover:text-violet-700"
                          href={href}
                          onClick={() => {
                            if (!item.isRead) markRead(item.id);
                            setOpen(false);
                          }}
                        >
                          {item.title}
                        </Link>
                      ) : (
                        <p className="text-xs font-semibold text-[#39384d]">{item.title}</p>
                      )}
                      <p className="mt-1 text-[11px] leading-4 text-[#77788b]">{item.message}</p>
                      <p className="mt-1.5 text-[9px] text-[#a0a0ae]">{formatDate(item.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 items-start gap-1">
                      {!item.isRead && (
                        <button
                          aria-label="Mark notification as read"
                          className="rounded p-1 text-[#9292a2] hover:bg-violet-100 hover:text-violet-700"
                          onClick={() => markRead(item.id)}
                          type="button"
                        >
                          <Check size={14} />
                        </button>
                      )}
                      <button
                        aria-label="Delete notification"
                        className="rounded p-1 text-[#a0a0ae] hover:bg-rose-50 hover:text-rose-600"
                        onClick={() => removeNotification(item.id)}
                        type="button"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-9 text-center text-xs text-[#9292a2]">
              You&apos;re all caught up. No notifications yet.
            </p>
          )}

          <div className="border-t border-[#f0eff5] p-3 text-center">
            <Link
              className="text-[11px] font-semibold text-violet-600 hover:text-violet-800"
              href="/notifications"
              onClick={() => setOpen(false)}
            >
              View all notifications
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
