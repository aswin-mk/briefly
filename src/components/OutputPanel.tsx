"use client";

import { Sparkles, Copy, Download, AlertCircle, Check } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

interface OutputPanelProps {
  completion: string;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export default function OutputPanel({
  completion,
  isLoading,
  errorMessage,
  onRetry,
}: OutputPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!completion) return;
    navigator.clipboard.writeText(completion);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!completion) return;
    const blob = new Blob([completion], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "briefly-summary.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="relative glass-panel rounded-[64px] corner-squircle p-6 flex flex-col h-full min-h-0 overflow-hidden">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <h2 className="text-lg font-medium text-slate-800">Result</h2>
        {completion && (
          <div className="flex gap-2">
            <button
              type="button"
              className="p-2 glass-input hover:bg-white/20 rounded-2xl corner-squircle text-slate-600 transition-colors cursor-pointer"
              onClick={handleCopy}
              title="Copy to clipboard"
            >
              {copied ? (
                <Check size={16} className="text-emerald-600" />
              ) : (
                <Copy size={16} />
              )}
            </button>
            <button
              type="button"
              className="p-2 glass-input hover:bg-white/20 rounded-2xl corner-squircle text-slate-600 transition-colors cursor-pointer"
              onClick={handleDownload}
              title="Download .md"
            >
              <Download size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-2">
        {errorMessage && (
          <div className="p-4 mb-4 rounded-3xl corner-squircle bg-red-500/10 border border-red-500/30 text-red-700 flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1 text-sm">
              <p className="font-medium text-red-800">Generation Failed</p>
              <p className="mt-1 opacity-90">{errorMessage}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 px-3 py-1.5 text-xs font-medium rounded-2xl corner-squircle bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {!completion && !isLoading && !errorMessage ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
            <Sparkles size={48} className="mb-4" />
            <p>Your summary will appear here.</p>
          </div>
        ) : (
          completion && (
            <div className="text-slate-800 leading-relaxed [&>p]:mb-4 [&>ul]:list-disc [&>ul]:ml-6 [&>h3]:font-bold [&>h3]:text-lg [&>h3]:mb-2">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  table: ({ children }) => (
                    <div className="my-4 overflow-x-auto rounded-3xl corner-squircle border border-white/20 bg-white/10">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="bg-white/30 text-slate-700 font-semibold border-b border-slate-100/80">
                      {children}
                    </thead>
                  ),
                  th: ({ children }) => (
                    <th className="px-3.5 py-2.5 font-semibold">{children}</th>
                  ),
                  td: ({ children }) => (
                    <td className="px-3.5 py-2.5 align-top border-t border-slate-200/60">
                      {children}
                    </td>
                  ),
                }}
              >
                {completion}
              </ReactMarkdown>
            </div>
          )
        )}
      </div>

      {copied && (
        <div
          role="status"
          className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-2 rounded-full corner-squircle bg-white/10 backdrop-blur-xl border border-white/20 shadow-lg shadow-indigo-950/10 text-xs font-medium text-slate-800"
        >
          <Check size={14} className="text-emerald-600 shrink-0" />
          <span>Copied to clipboard</span>
        </div>
      )}
    </section>
  );
}
