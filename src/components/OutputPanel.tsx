"use client";

import { Sparkles, Copy, Download, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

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
  const handleCopy = () => {
    if (!completion) return;
    navigator.clipboard.writeText(completion);
    alert("Copied to clipboard!");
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
    <section className="glass-panel rounded-2xl p-6 flex flex-col h-full min-h-0 overflow-hidden">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <h2 className="text-lg font-medium text-slate-800">Result</h2>
        {completion && (
          <div className="flex gap-2">
            <button
              type="button"
              className="p-2 glass-input hover:bg-white/20 rounded-lg text-slate-600 transition-colors cursor-pointer"
              onClick={handleCopy}
              title="Copy to clipboard"
            >
              <Copy size={16} />
            </button>
            <button
              type="button"
              className="p-2 glass-input hover:bg-white/20 rounded-lg text-slate-600 transition-colors cursor-pointer"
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
          <div className="p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1 text-sm">
              <p className="font-medium text-red-800">Generation Failed</p>
              <p className="mt-1 opacity-90">{errorMessage}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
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
              <ReactMarkdown>{completion}</ReactMarkdown>
            </div>
          )
        )}
      </div>
    </section>
  );
}
