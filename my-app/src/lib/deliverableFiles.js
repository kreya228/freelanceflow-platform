const DATABASE_NAME = "freelanceflow-deliverable-files";
const DATABASE_VERSION = 1;
const STORE_NAME = "files";

function openDatabase() {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("Persistent file storage is not available in this browser."),
    );
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error("Could not open file storage."));
    request.onblocked = () =>
      reject(new Error("File storage is blocked by another browser tab."));
  });
}

function runTransaction(mode, makeRequest) {
  return openDatabase().then(
    (database) =>
      new Promise((resolve, reject) => {
        let result;
        const transaction = database.transaction(STORE_NAME, mode);
        const request = makeRequest(transaction.objectStore(STORE_NAME));

        request.onsuccess = () => {
          result = request.result;
        };
        request.onerror = () => {
          reject(request.error || new Error("File storage request failed."));
        };
        transaction.oncomplete = () => {
          database.close();
          resolve(result);
        };
        transaction.onerror = () => {
          database.close();
          reject(transaction.error || new Error("File storage transaction failed."));
        };
        transaction.onabort = () => {
          database.close();
          reject(transaction.error || new Error("File storage transaction was aborted."));
        };
      }),
  );
}

function createFileId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `file-${crypto.randomUUID()}`;
  }
  return `file-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function saveDeliverableFile(file) {
  const id = createFileId();
  await runTransaction("readwrite", (store) =>
    store.put({
      id,
      blob: file,
      name: file.name,
      type: file.type || "application/octet-stream",
      size: file.size,
    }),
  );
  return {
    id,
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
  };
}

export async function getDeliverableFile(id) {
  const record = await runTransaction("readonly", (store) => store.get(id));
  return record?.blob || null;
}

export async function removeDeliverableFile(id) {
  await runTransaction("readwrite", (store) => store.delete(id));
}

export function formatFileSize(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}
