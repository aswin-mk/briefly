'use client';

import { useEffect, useState } from 'react';
import { Link2, FileText, AlignLeft, Sparkles, Copy, Download, AlertCircle } from 'lucide-react';

import { useCompletion } from '@ai-sdk/react';
import ReactMarkdown from 'react-markdown';
import { fileToBase64, isPdfFile } from '@/utils/file';
import FileUpload from '@/components/FileUpload';
import { isValidHttpUrl } from '@/utils/url';
import UrlInput from '@/components/UrlInput';

export default function Workspace() {
  const [activeTab, setActiveTab] = useState<'url' | 'file' | 'text'>('text');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetUrl, setTargetUrl] = useState('');

  const [inputContent, setInputContent] = useState('');
  const [format, setFormat] = useState('Bullet Points');

  const { completion, complete, isLoading, error } = useCompletion({
    api: '/api/summarize',
    streamProtocol: "text"
  });

  const handleGenerate = async () => {
    if (activeTab === 'text') {
      if (!inputContent) return;
      await complete(inputContent, { body: { format } });
      return;
    }

    if (activeTab === 'file') {
      if (!selectedFile) return;

      if (isPdfFile(selectedFile)) {
        const base64Data = await fileToBase64(selectedFile);
        await complete('Summarize this document.', {
          body: {
            format,
            file: {
              data: base64Data,
              mediaType: 'application/pdf',
            },
          },
        });
      }
      else {
        const textContent = await selectedFile.text();
        await complete(textContent, { body: { format } });
      }
    }

    if (activeTab === 'url') {
      if (!isValidHttpUrl(targetUrl)) return;
      await complete('Summarize this webpage.', {
        body: {
          format,
          url: targetUrl.trim(),
        },
      });
      return;
    }
  };

  const handleCopy = () => {
    if (!completion) return;
    navigator.clipboard.writeText(completion);
    alert('Copied to clipboard!'); // You can replace this with a fancy toast notification later
  };

  const handleDownload = () => {
    if (!completion) return;
    const blob = new Blob([completion], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'briefly-summary.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const getReadableError = (err: Error | undefined): string | null => {
    if (!err) return null;

    try {
      const parsed = JSON.parse(err.message);
      if (parsed.error) return parsed.error;
    } catch {
      // Not JSON, fall back to raw message
    }

    if (err.message.includes('503') || err.message.toLowerCase().includes('high demand')) {
      return 'Gemini is currently experiencing high demand. Please try again in a few seconds.';
    }

    if (err.message.includes('429')) {
      return 'Rate limit reached. Please wait a moment before generating another summary.';
    }

    return err.message || 'An unexpected error occurred while generating the summary.';
  };

  const errorMessage = getReadableError(error);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-9rem)] overflow-hidden">

      {/* LEFT COLUMN: Input Section */}
      <section className="glass-panel rounded-2xl p-6 flex flex-col h-full min-h-0 overflow-hidden">
        {/* Decorative glowing orb in the background */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-300/20 rounded-full blur-3xl pointer-events-none" />

        <h1 className=" text-2xl font-semibold tracking-tight text-slate-800">What are we summarizing?</h1>

        {/* Input Type Tabs */}
        <div className="shrink-0 flex gap-2 p-1 glass-input rounded-2xl w-full">
          <button
            onClick={() => setActiveTab('url')}
            className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${activeTab === 'url' ? 'bg-white/40 shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Link2 size={16} /> URL
          </button>
          <button
            onClick={() => setActiveTab('file')}
            className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${activeTab === 'file' ? 'bg-white/40 shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <FileText size={16} /> Upload
          </button>
          <button
            onClick={() => setActiveTab('text')}
            className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${activeTab === 'text' ? 'bg-white/40 shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <AlignLeft size={16} /> Text
          </button>
        </div>

        {/* Dynamic Input Area (Changes based on active tab) */}
        <div className="flex-1 flex min-h-0 overflow-y-auto my-4 pr-1">
          {activeTab === 'text' && (
            <textarea
              className="w-full h-full glass-input p-4 resize-none"
              placeholder="Paste your article, notes, or transcript here..."
              value={inputContent}
              onChange={(e) => setInputContent(e.target.value)}
            />
          )}
          {activeTab === 'url' && (
            <UrlInput url={targetUrl} onUrlChange={setTargetUrl} />
          )}
          {activeTab === 'file' && (
            <FileUpload
              selectedFile={selectedFile}
              onFileSelect={setSelectedFile}
            />
          )}
        </div>

        {/* Action Controls */}
        <div className="shrink-0 flex gap-4">
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="glass-input px-4 py-3 text-sm appearance-none cursor-pointer flex-1"
          >
            <option>TL;DR</option>
            <option>Bullet Points</option>
            <option>Executive Brief</option>
            <option>Explain Like I'm 5</option>
          </select>

          <button
            onClick={handleGenerate}
            disabled={
              isLoading ||
              (activeTab === 'text' && !inputContent) ||
              (activeTab === 'file' && !selectedFile) ||
              (activeTab === 'url' && !isValidHttpUrl(targetUrl))
            }
            className="bg-indigo-600/90 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-600/20 backdrop-blur-md transition-all disabled:opacity-50"
          >
            {isLoading ? <span className="animate-pulse">Analyzing...</span> : <><Sparkles size={18} /> Generate</>}
          </button>
        </div>
      </section>

      {/* RIGHT COLUMN: Output Section */}
      <section className="glass-panel rounded-2xl p-6 flex flex-col h-full min-h-0 overflow-hidden">

        {/* Header and Action Buttons */}
        <div className="flex justify-between items-center mb-6 shrink-0">
          <h2 className="text-lg font-medium text-slate-800">Result</h2>
          {completion && (
            <div className="flex gap-2">
              <button className="p-2 glass-input hover:bg-white/20 rounded-lg text-slate-600 transition-colors" onClick={handleCopy} title="Copy to clipboard">
                <Copy size={16} />
              </button>
              <button className="p-2 glass-input hover:bg-white/20 rounded-lg text-slate-600 transition-colors" onClick={handleDownload} title="Download .md">
                <Download size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Display area for the summary */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-2">
          {errorMessage && (
            <div className="p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 flex items-start gap-3">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
              <div className="flex-1 text-sm">
                <p className="font-medium text-red-800">Generation Failed</p>
                <p className="mt-1 opacity-90">{errorMessage}</p>
                <button
                  type="button"
                  onClick={handleGenerate}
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

    </div>
  );
}