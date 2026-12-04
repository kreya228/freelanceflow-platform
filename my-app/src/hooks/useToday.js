"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function getClientSnapshot() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function getServerSnapshot() {
  return "2026-12-04";
}

export default function useToday() {
  return useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
}
