"use client";

import { Sparkles } from "lucide-react";
import FormatSelect from "./FormatSelect";

interface ActionControlsProps {
  format: string;
  onFormatChange: (format: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  isDisabled: boolean;
}

export default function ActionControls({
  format,
  onFormatChange,
  onGenerate,
  isLoading,
  isDisabled,
}: ActionControlsProps) {
  return (
    <div className="shrink-0 flex gap-4">
      <FormatSelect
        value={format}
        onChange={onFormatChange}
        direction="up"
        className="flex-1"
      />

      <button
        type="button"
        onClick={onGenerate}
        disabled={isLoading || isDisabled}
        className="bg-indigo-600/90 corner-squircle hover:bg-indigo-600 text-white px-6 py-3 rounded-3xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-600/20 backdrop-blur-md transition-all disabled:opacity-50 hover:cursor-pointer disabled:cursor-not-allowed"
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
