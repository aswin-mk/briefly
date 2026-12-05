"use client";

import { Link2, FileText, AlignLeft } from "lucide-react";

export type InputTab = "url" | "file" | "text";

interface InputTabsProps {
  activeTab: InputTab;
  onTabChange: (tab: InputTab) => void;
}

const TABS: { id: InputTab; label: string; icon: typeof Link2 }[] = [
  { id: "url", label: "URL", icon: Link2 },
  { id: "file", label: "Upload", icon: FileText },
  { id: "text", label: "Text", icon: AlignLeft },
];

export default function InputTabs({ activeTab, onTabChange }: InputTabsProps) {
  return (
    <div className="shrink-0 flex gap-2 p-1 glass-input rounded-4xl w-full">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onTabChange(id)}
          className={`flex-1 py-2 px-4 rounded-3xl corner-squircle text-sm font-medium flex cursor-pointer items-center justify-center gap-2 transition-all ${
            activeTab === id
              ? "bg-white/40 shadow-sm text-indigo-700"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Icon size={16} /> {label}
        </button>
      ))}
    </div>
  );
}
