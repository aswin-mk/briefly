"use client";

import { Sparkles } from "lucide-react";

interface ActionControlsProps {
  format: string;
  onFormatChange: (format: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  isDisabled: boolean;
}

const FORMAT_OPTIONS = [
  "TL;DR",
  "Bullet Points",
  "Executive Brief",
  "Explain Like I'm 5",
];

export default function ActionControls({
  format,
  onFormatChange,
  onGenerate,
  isLoading,
  isDisabled,
}: ActionControlsProps) {
  return (
    <div className="shrink-0 flex gap-4">
      <select
        value={format}
        onChange={(e) => onFormatChange(e.target.value)}
        className="glass-input px-4 py-3 text-sm appearance-none cursor-pointer flex-1"
      >
        {FORMAT_OPTIONS.map((option) => (
          <option key={option} value={option} className="cursor-pointer">
            {option}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onGenerate}
        disabled={isLoading || isDisabled}
        className="bg-indigo-600/90 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-600/20 backdrop-blur-md transition-all disabled:opacity-50 hover:cursor-pointer disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <span className="animate-pulse">Analyzing...</span>
        ) : (
          <>
            <Sparkles size={18} /> Generate
          </>
        )}
      </button>
    </div>
  );
}
