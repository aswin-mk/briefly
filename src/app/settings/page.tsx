"use client";

import { useEffect, useState } from "react";
import { Check, Trash2, RotateCcw } from "lucide-react";
import {
  clearLibrary,
  getLibrary,
  getSettings,
  saveSettings,
} from "@/utils/storage";
import { DEFAULT_SETTINGS, UserSettings } from "@/types/briefly";

const FORMAT_OPTIONS = [
  "TL;DR",
  "Bullet Points",
  "Executive Brief",
  "Explain Like I'm 5",
];

const LENGTH_OPTIONS: UserSettings["summaryLength"][] = [
  "Concise",
  "Balanced",
  "Detailed",
];

export default function SettingsPage() {
  const [draft, setDraft] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [libraryCount, setLibraryCount] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(getSettings());
    setLibraryCount(getLibrary().length);
  }, []);

  const handleSave = () => {
    saveSettings(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleReset = () => {
    setDraft(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
  };

  const handleClearLibrary = () => {
    clearLibrary();
    setLibraryCount(0);
  };

  return (
    <div className="max-w-2xl mx-auto h-[calc(100vh-9rem)] overflow-hidden">
      <section className="glass-panel rounded-2xl p-6 flex flex-col h-full min-h-0 overflow-hidden">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-800 mb-4 shrink-0">
          Settings
        </h1>

        <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-5">
          {/* Default Format */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Default Summary Format
            </label>
            <select
              value={draft.defaultFormat}
              onChange={(e) =>
                setDraft({ ...draft, defaultFormat: e.target.value })
              }
              className="w-full glass-input px-3.5 py-2.5 text-sm cursor-pointer"
            >
              {FORMAT_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="cursor-pointer">
                  <div className="cursor-pointer glass-panel w-full px-2 py-1">
                    {opt}
                  </div>
                </option>
              ))}
            </select>
          </div>

          {/* Summary Depth / Length */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Summary Length
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 glass-input rounded-xl">
              {LENGTH_OPTIONS.map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setDraft({ ...draft, summaryLength: len })}
                  className={`py-2 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                    draft.summaryLength === len
                      ? "bg-white/70 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          {/* Auto-save Toggle */}
          <div className="flex items-center justify-between glass-input p-3.5">
            <div>
              <p className="text-sm font-medium text-slate-800">
                Auto-save to Library
              </p>
              <p className="text-xs text-slate-500">
                Store completed summaries locally in your browser
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draft.autoSaveToLibrary}
              onClick={() =>
                setDraft({
                  ...draft,
                  autoSaveToLibrary: !draft.autoSaveToLibrary,
                })
              }
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                draft.autoSaveToLibrary ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  draft.autoSaveToLibrary ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Custom System Instructions */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Custom Prompt Instructions (Optional)
            </label>
            <textarea
              rows={3}
              value={draft.customInstructions}
              onChange={(e) =>
                setDraft({ ...draft, customInstructions: e.target.value })
              }
              placeholder="e.g., Highlight key metrics and action items in bold..."
              className="w-full glass-input p-3 text-sm resize-none"
            />
          </div>

          {/* Local Storage Management */}
          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800">
                Local Storage
              </p>
              <p className="text-xs text-slate-500">
                {libraryCount} saved{" "}
                {libraryCount === 1 ? "summary" : "summaries"}
              </p>
            </div>
            <button
              type="button"
              disabled={libraryCount === 0}
              onClick={handleClearLibrary}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-40 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 size={14} /> Clear History
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 pt-4 mt-4 border-t border-slate-200/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-white/40 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw size={14} /> Reset Defaults
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="bg-indigo-600/90 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check size={16} /> Saved
              </>
            ) : (
              "Save Preferences"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
