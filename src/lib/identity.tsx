// Identitas peserta: nama tampil + userId anonim UUID di localStorage.
// Tidak ada password. userId tidak ditampilkan.

const ID_KEY = "ctf_user_id";
const NAME_KEY = "ctf_name";

export interface Identity {
  userId: string;
  name: string;
}

export function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  // fallback
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function loadIdentity(): Identity | null {
  if (typeof window === "undefined") return null;
  const userId = window.localStorage.getItem(ID_KEY);
  const name = window.localStorage.getItem(NAME_KEY);
  if (userId && name) return { userId, name };
  return null;
}

export function saveIdentity(id: Identity) {
  window.localStorage.setItem(ID_KEY, id.userId);
  window.localStorage.setItem(NAME_KEY, id.name);
}

export function clearIdentity() {
  window.localStorage.removeItem(ID_KEY);
  window.localStorage.removeItem(NAME_KEY);
}

export function ensureUserId(): string {
  let id = window.localStorage.getItem(ID_KEY);
  if (!id) {
    id = uuid();
    window.localStorage.setItem(ID_KEY, id);
  }
  return id;
}
