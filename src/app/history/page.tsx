"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Trash2,
  FileText,
  Link2,
  AlignLeft,
  Clock,
  ArrowUpRight,
  FolderOpen,
  ExternalLink,
} from "lucide-react";
import { deleteSummaryFromLibrary, getLibrary } from "@/utils/storage";
import { SummaryItem } from "@/types/briefly";
import OutputPanel from "@/components/OutputPanel";

export default function LibraryPage() {
  const router = useRouter();
  const [items, setItems] = useState<SummaryItem[]>([]);
  const [selected, setSelected] = useState<SummaryItem | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "url" | "file" | "text">(
    "all",
  );

  useEffect(() => {
    const saved = getLibrary();
    setItems(saved);
    if (saved.length > 0) setSelected(saved[0]);
  }, []);

  const handleDelete = (id: string) => {
    const updated = deleteSummaryFromLibrary(id);
    setItems(updated);
    if (selected?.id === id) {
      setSelected(updated[0] ?? null);
    }
  };

  const filtered = items.filter((item) => {
    const matchesType = typeFilter === "all" || item.sourceType === typeFilter;
    const matchesQuery =
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.summary.toLowerCase().includes(query.toLowerCase()) ||
      item.sourceLabel.toLowerCase().includes(query.toLowerCase());
    return matchesType && matchesQuery;
  });

  const getSourceIcon = (type: SummaryItem["sourceType"]) => {
    if (type === "url") return <Link2 size={14} className="text-sky-600" />;
    if (type === "file")
      return <FileText size={14} className="text-indigo-600" />;
    return <AlignLeft size={14} className="text-purple-600" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-9rem)] overflow-hidden">
      {/* LEFT COLUMN: Saved Summaries List */}
      <section className="glass-panel rounded-4xl corner-squircle p-6 flex flex-col h-full min-h-0 overflow-hidden">
        <div className="shrink-0 flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-800">
            Library
          </h1>
          {selected && (
            <button
              type="button"
              onClick={() => router.push(`/workspace?id=${selected.id}`)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
            >
              Open in Workspace <ExternalLink size={13} />
            </button>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div className="shrink-0 flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved summaries..."
              className="w-full glass-input pl-10 pr-4 py-2 text-sm"
            />
          </div>

          <div className="flex gap-1 p-1 glass-input rounded-3xl corner-squircle">
            {(["all", "url", "file", "text"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTypeFilter(tab)}
                className={`px-3 py-1 rounded-2xl corner-squircle text-xs font-medium capitalize transition-all cursor-pointer ${
                  typeFilter === tab
                    ? "bg-white/60 text-indigo-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable History List */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
              <FolderOpen size={40} className="mb-3 opacity-50" />
              <p className="text-sm font-medium text-slate-600">
                {items.length === 0
                  ? "Your library is empty"
                  : "No matching summaries"}
              </p>
              <p className="text-xs mt-1">
                {items.length === 0
                  ? "Generated summaries will appear here automatically."
                  : "Try adjusting your search or filter."}
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = selected?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className={`group glass-input p-4 cursor-pointer transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? "bg-white/75 border-indigo-400/60 shadow-xs"
                      : "hover:bg-white/65"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      {getSourceIcon(item.sourceType)}
                      <span className="truncate max-w-[180px]">
                        {item.sourceLabel}
                      </span>
                      <span>•</span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 font-medium">
                        {item.format}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-800 truncate group-hover:text-indigo-700 transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {item.summary.replace(/[#*_`>-]/g, "")}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-2">
                      <Clock size={12} />
                      <span>
                        {new Date(item.createdAt).toLocaleDateString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="p-1.5 rounded-2xl corner-squircle text-slate-400 group-hover:text-indigo-600 transition-colors">
                      <ArrowUpRight size={16} />
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      className="p-1.5 rounded-2xl corner-squircle text-slate-400 hover:text-red-600 hover:bg-red-500/10 transition-colors"
                      title="Delete summary"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* RIGHT COLUMN: Summary Preview */}
      <OutputPanel
        completion={selected?.summary ?? ""}
        isLoading={false}
        errorMessage={null}
        onRetry={() => {}}
      />
    </div>
  );
}
