"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { CLIENT_STORAGE_KEY, INITIAL_CLIENTS } from "../constants/clientData";

const CLIENTS_UPDATED_EVENT = "freelanceflow:clients-updated";
const STORAGE_ERROR_PREFIX = "\u0000storage-error:";
const EMPTY_STORAGE_SNAPSHOT = "\u0000empty";

function isClientList(value) {
  return (
    Array.isArray(value) &&
    value.every(
      (client) =>
        client &&
        typeof client.id === "string" &&
        typeof client.name === "string" &&
        typeof client.email === "string" &&
        typeof client.company === "string" &&
        typeof client.phone === "string" &&
        ["Active", "Inactive"].includes(client.status),
    )
  );
}

function getSnapshot() {
  try {
    return window.localStorage.getItem(CLIENT_STORAGE_KEY) ?? EMPTY_STORAGE_SNAPSHOT;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Storage is unavailable.";
    return `${STORAGE_ERROR_PREFIX}${message}`;
  }
}

function getServerSnapshot() {
  return null;
}

function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(CLIENTS_UPDATED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CLIENTS_UPDATED_EVENT, callback);
  };
}

export default function useClients() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [writeError, setWriteError] = useState("");

  const storedState = useMemo(() => {
    if (snapshot === null || snapshot === EMPTY_STORAGE_SNAPSHOT) {
      return { clients: INITIAL_CLIENTS, error: "" };
    }

    if (snapshot.startsWith(STORAGE_ERROR_PREFIX)) {
      return {
        clients: INITIAL_CLIENTS,
        error: "Browser storage is unavailable. Client changes cannot be saved.",
      };
    }

    try {
      const clients = JSON.parse(snapshot);
      if (!isClientList(clients)) {
        throw new Error("Saved client data does not have the expected format.");
      }
      return { clients, error: "" };
    } catch (error) {
      console.error("Unable to read FreelanceFlow client data from localStorage.", error);
      return {
        clients: INITIAL_CLIENTS,
        error: "Saved client data could not be loaded. Changes may replace invalid saved data.",
      };
    }
  }, [snapshot]);

  const setClients = useCallback(
    (update) => {
      const nextClients =
        typeof update === "function" ? update(storedState.clients) : update;

      try {
        if (!isClientList(nextClients)) {
          throw new Error("Client updates must contain valid client records.");
        }

        window.localStorage.setItem(
          CLIENT_STORAGE_KEY,
          JSON.stringify(nextClients),
        );
        window.dispatchEvent(new Event(CLIENTS_UPDATED_EVENT));
        setWriteError("");
        return true;
      } catch (error) {
        console.error("Unable to save FreelanceFlow client data to localStorage.", error);
        setWriteError(
          "Client changes could not be saved in this browser. Check your storage settings.",
        );
        return false;
      }
    },
    [storedState.clients],
  );

  return {
    clients: storedState.clients,
    setClients,
    ready: snapshot !== null,
    storageError: storedState.error || writeError,
  };
}
