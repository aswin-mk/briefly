import { DEFAULT_SETTINGS, SummaryItem, UserSettings } from "@/types/briefly";

const LIBRARY_KEY = "briefly_library_v1";
const SETTINGS_KEY = "briefly_settings_v1";

export function getLibrary(): SummaryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    return raw ? (JSON.parse(raw) as SummaryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveSummaryToLibrary(item: SummaryItem): SummaryItem[] {
  const current = getLibrary();
  const updated = [item, ...current].slice(0, 50); // Keep latest 50 summaries
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteSummaryFromLibrary(id: string): SummaryItem[] {
  const updated = getLibrary().filter((item) => item.id !== id);
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(updated));
  return updated;
}

export function clearLibrary(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(LIBRARY_KEY);
}

export function getSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
