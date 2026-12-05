import type { ReactNode } from "react";

export interface AvatarDef {
  id: string;
  name: string;
  label: string;
  svg: ReactNode;
}

export const AVATARS: AvatarDef[] = [
  {
    id: "topi-cokelat",
    name: "Detektif Topi Cokelat",
    label: "Topi Cokelat",
    svg: (
      <>
        <rect x="4" y="1" width="8" height="2" fill="#92400E" />
        <rect x="2" y="3" width="12" height="2" fill="#78350F" />
        <rect x="4" y="5" width="8" height="6" fill="#FDE68A" />
        <rect x="5" y="7" width="2" height="2" fill="#090D16" />
        <rect x="9" y="7" width="2" height="2" fill="#090D16" />
        <rect x="6" y="10" width="4" height="1" fill="#9A3412" />
        <rect x="3" y="11" width="10" height="5" fill="#B45309" />
        <rect x="7" y="11" width="2" height="4" fill="#FFFFFF" />
      </>
    ),
  },
  {
    id: "kacamata-biru",
    name: "Detektif Kacamata",
    label: "Kacamata Biru",
    svg: (
      <>
        <rect x="4" y="2" width="8" height="3" fill="#0284C7" />
        <rect x="3" y="4" width="10" height="1" fill="#090D16" />
        <rect x="4" y="5" width="8" height="6" fill="#FED7AA" />
        <rect x="4" y="7" width="3" height="2" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
        <rect x="9" y="7" width="3" height="2" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
        <rect x="7" y="7" width="2" height="1" fill="#090D16" />
        <rect x="6" y="10" width="4" height="1" fill="#090D16" />
        <rect x="3" y="11" width="10" height="5" fill="#1E1B4B" />
        <rect x="6" y="11" width="4" height="3" fill="#FACC15" />
      </>
    ),
  },
  {
    id: "topi-merah",
    name: "Detektif Topi Merah",
    label: "Topi Merah",
    svg: (
      <>
        <rect x="4" y="2" width="8" height="2" fill="#EF4444" />
        <rect x="3" y="4" width="12" height="1" fill="#090D16" />
        <rect x="4" y="5" width="8" height="6" fill="#FDE68A" />
        <rect x="5" y="7" width="2" height="2" fill="#090D16" />
        <rect x="9" y="7" width="2" height="2" fill="#090D16" />
        <rect x="6" y="10" width="4" height="1" fill="#EA580C" />
        <rect x="3" y="11" width="10" height="5" fill="#10B981" />
        <rect x="6" y="11" width="4" height="5" fill="#FFFFFF" />
      </>
    ),
  },
  {
    id: "rambut-ungu",
    name: "Detektif Rambut Ungu",
    label: "Rambut Ungu",
    svg: (
      <>
        <rect x="3" y="2" width="10" height="3" fill="#7C3AED" />
        <rect x="3" y="5" width="2" height="4" fill="#7C3AED" />
        <rect x="11" y="5" width="2" height="4" fill="#7C3AED" />
        <rect x="5" y="5" width="6" height="6" fill="#FED7AA" />
        <rect x="5" y="7" width="2" height="2" fill="#090D16" />
        <rect x="9" y="7" width="2" height="2" fill="#090D16" />
        <rect x="6" y="10" width="4" height="1" fill="#9A3412" />
        <rect x="3" y="11" width="10" height="5" fill="#EA580C" />
        <rect x="6" y="11" width="4" height="4" fill="#FACC15" />
      </>
    ),
  },
];

export const PLAYER_STORAGE_KEY = "misteri_arcade_player";

export interface SavedPlayer {
  name: string;
  avatarName: string;
}

export function loadSavedPlayer(): SavedPlayer | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PLAYER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedPlayer>;
    if (typeof parsed.name === "string" && parsed.name.trim()) {
      return {
        name: parsed.name.trim(),
        avatarName: typeof parsed.avatarName === "string" ? parsed.avatarName : AVATARS[0].name,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function savePlayer(player: SavedPlayer): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
  } catch {
    // ignore storage errors
  }
}
