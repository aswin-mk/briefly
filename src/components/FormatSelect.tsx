"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export const FORMAT_OPTIONS = [
  "TL;DR",
  "Bullet Points",
  "Executive Brief",
  "Explain Like I'm 5",
];

interface FormatSelectProps {
  value: string;
  onChange: (value: string) => void;
  direction?: "up" | "down";
  className?: string;
}

export default function FormatSelect({
  value,
  onChange,
  direction = "down",
  className = "",
}: FormatSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full glass-input px-4 py-3 text-sm font-medium text-slate-800 flex items-center justify-between gap-2 hover:bg-white/60 transition-all cursor-pointer"
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-500 transition-transform duration-200 ${
            open ? "rotate-180 text-indigo-600" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute left-0 right-0 z-50 rounded-4xl corner-squircle bg-white/10 cursor-pointer backdrop-blur-xl border border-white/45 p-1.5 shadow-lg shadow-indigo-950/10 space-y-0.5 ${
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {FORMAT_OPTIONS.map((option) => {
            const isSelected = option === value;
            return (
              <li key={option} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 bg-white/10 cursor-pointer rounded-3xl corner-squircle text-sm flex items-center justify-between transition-colors ${
                    isSelected
                      ? "bg-white/10 text-indigo-700 font-semibold"
                      : "text-slate-700 hover:text-black"
                  }`}
                >
                  <span>{option}</span>
                  {isSelected && (
                    <Check size={15} className="text-indigo-600" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
