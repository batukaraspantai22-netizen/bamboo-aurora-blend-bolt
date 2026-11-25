import type { Survey } from "./types";

const DB_NAME = "sda-banjar";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("surveys")) {
        db.createObjectStore("surveys", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("photos")) {
        db.createObjectStore("photos");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB gagal dibuka"));
  });
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Permintaan penyimpanan gagal"));
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;

function db() {
  if (!dbPromise) dbPromise = openDb();
  return dbPromise;
}

export async function loadSurveys(): Promise<Survey[]> {
  const database = await db();
  const tx = database.transaction("surveys", "readonly");
  const all = await requestToPromise(tx.objectStore("surveys").getAll());
  return (all as Survey[]).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export async function saveSurvey(survey: Survey) {
  const database = await db();
  const tx = database.transaction("surveys", "readwrite");
  tx.objectStore("surveys").put(survey);
  await transactionDone(tx);
}

export async function deleteSurveyRecord(id: string) {
  const database = await db();
  const tx = database.transaction("surveys", "readwrite");
  tx.objectStore("surveys").delete(id);
  await transactionDone(tx);
}

export async function savePhoto(id: string, blob: Blob) {
  const database = await db();
  const tx = database.transaction("photos", "readwrite");
  tx.objectStore("photos").put(blob, id);
  await transactionDone(tx);
}

export async function getPhoto(id: string): Promise<Blob | undefined> {
  const database = await db();
  const tx = database.transaction("photos", "readonly");
  const blob = await requestToPromise(tx.objectStore("photos").get(id));
  return blob instanceof Blob ? blob : undefined;
}

export async function deletePhoto(id: string) {
  const database = await db();
  const tx = database.transaction("photos", "readwrite");
  tx.objectStore("photos").delete(id);
  await transactionDone(tx);
}

function transactionDone(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Transaksi gagal"));
    tx.onabort = () => reject(tx.error ?? new Error("Transaksi dibatalkan"));
  });
}
