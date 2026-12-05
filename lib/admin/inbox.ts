import "server-only";
import { randomUUID } from "crypto";
import { getDataStore, updateJsonFile } from "./store";

/**
 * Contact messages and newsletter subscribers, kept in the PRIVATE data
 * repo (or .data/ locally) — never in the public site repo.
 *   messages/YYYY-MM.json   one file per month, newest first
 *   subscribers.json        all subscribers
 */

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface Subscriber {
  email: string;
  source: string;
  createdAt: string;
}

const MESSAGES_DIR = "messages";
const SUBSCRIBERS_PATH = "subscribers.json";
const MONTH_FILE = /^\d{4}-\d{2}\.json$/;

function monthFile(date: Date): string {
  return `${MESSAGES_DIR}/${date.toISOString().slice(0, 7)}.json`;
}

/* ---------------------------------------------------------------- Messages */

export async function addMessage(input: Omit<ContactMessage, "id" | "createdAt" | "read">) {
  const now = new Date();
  const msg: ContactMessage = { id: randomUUID(), ...input, createdAt: now.toISOString(), read: false };
  await updateJsonFile<ContactMessage[]>(
    getDataStore(),
    monthFile(now),
    [],
    (list) => [msg, ...list],
    "New contact message"
  );
  return msg;
}

export async function listMessages(): Promise<ContactMessage[]> {
  const store = getDataStore();
  const months = (await store.list(MESSAGES_DIR)).filter((f) => MONTH_FILE.test(f)).sort().reverse();
  const lists = await Promise.all(
    months.map(async (f) => {
      const file = await store.read(`${MESSAGES_DIR}/${f}`);
      return file ? (JSON.parse(file.content) as ContactMessage[]) : [];
    })
  );
  return lists.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function changeMessage(id: string, createdAt: string, change: (list: ContactMessage[]) => ContactMessage[], message: string) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid message date");
  await updateJsonFile<ContactMessage[]>(getDataStore(), monthFile(date), [], change, message);
}

export async function setMessageRead(id: string, createdAt: string, read: boolean) {
  await changeMessage(
    id,
    createdAt,
    (list) => list.map((m) => (m.id === id ? { ...m, read } : m)),
    read ? "Mark message read" : "Mark message unread"
  );
}

export async function deleteMessage(id: string, createdAt: string) {
  await changeMessage(id, createdAt, (list) => list.filter((m) => m.id !== id), "Delete message");
}

/* ------------------------------------------------------------- Subscribers */

export async function addSubscriber(email: string, source: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  let added = false;
  await updateJsonFile<Subscriber[]>(
    getDataStore(),
    SUBSCRIBERS_PATH,
    [],
    (list) => {
      added = !list.some((s) => s.email === normalized);
      return added ? [{ email: normalized, source, createdAt: new Date().toISOString() }, ...list] : list;
    },
    "New newsletter subscriber"
  );
  return added;
}

export async function listSubscribers(): Promise<Subscriber[]> {
  const file = await getDataStore().read(SUBSCRIBERS_PATH);
  const list = file ? (JSON.parse(file.content) as Subscriber[]) : [];
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteSubscriber(email: string) {
  const normalized = email.trim().toLowerCase();
  await updateJsonFile<Subscriber[]>(
    getDataStore(),
    SUBSCRIBERS_PATH,
    [],
    (list) => list.filter((s) => s.email !== normalized),
    "Remove newsletter subscriber"
  );
}
