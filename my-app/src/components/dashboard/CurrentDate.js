"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function getClientDate() {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function getServerDate() {
  return "Today";
}

export default function CurrentDate() {
  const date = useSyncExternalStore(subscribe, getClientDate, getServerDate);

  return (
    <p className="mb-2 text-[11px] font-medium text-[#85869a]">
      {date}
    </p>
  );
}
