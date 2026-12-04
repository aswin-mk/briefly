export interface SummaryItem {
  id: string;
  title: string;
  sourceType: "url" | "file" | "text";
  sourceLabel: string;
  format: string;
  summary: string;
  createdAt: string;
}

export interface UserSettings {
  defaultFormat: string;
  summaryLength: "Concise" | "Balanced" | "Detailed";
  autoSaveToLibrary: boolean;
  customInstructions: string;
}

export const DEFAULT_SETTINGS: UserSettings = {
  defaultFormat: "Bullet Points",
  summaryLength: "Balanced",
  autoSaveToLibrary: true,
  customInstructions: "",
};
