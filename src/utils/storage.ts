import type { Look } from '../types';

export interface SavedLook {
  id: string;
  title: string;
  look: Look;
  createdAt: number;
}

const CURRENT_KEY = 'customcast_ru_current_v1';
const ROSTER_KEY = 'customcast_ru_girls_v2';
const SAVED_KEY = 'customcast_ru_saved_v1';

export function loadCurrent(): Look | null {
  try {
    const raw = localStorage.getItem(CURRENT_KEY);
    return raw ? (JSON.parse(raw) as Look) : null;
  } catch {
    return null;
  }
}

export function saveCurrent(look: Look) {
  try {
    localStorage.setItem(CURRENT_KEY, JSON.stringify(look));
  } catch {
    /* ignore */
  }
}

export function loadSaved(): SavedLook[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? (JSON.parse(raw) as SavedLook[]) : [];
  } catch {
    return [];
  }
}

export function persistSaved(items: SavedLook[]) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

export interface Roster {
  girls: Look[];
  active: number;
}

export function loadRoster(): Roster | null {
  try {
    const raw = localStorage.getItem(ROSTER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Roster;
    if (!Array.isArray(parsed.girls) || parsed.girls.length !== 3) return null;
    return { girls: parsed.girls, active: Math.min(2, Math.max(0, parsed.active || 0)) };
  } catch {
    return null;
  }
}

export function saveRoster(roster: Roster) {
  try {
    localStorage.setItem(ROSTER_KEY, JSON.stringify(roster));
  } catch {
    /* ignore */
  }
}
