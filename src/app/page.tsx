"use client";

import { useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import { fileToBase64, isPdfFile } from "@/utils/file";
import { isValidHttpUrl } from "@/utils/url";
import { getReadableError } from "@/utils/error";
import InputTabs, { InputTab } from "@/components/InputTabs";
import ActionControls from "@/components/ActionControls";
import OutputPanel from "@/components/OutputPanel";
import FileUpload from "@/components/FileUpload";
import UrlInput from "@/components/UrlInput";

export default function Workspace() {
  const [activeTab, setActiveTab] = useState<InputTab>("text");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetUrl, setTargetUrl] = useState("");
  const [inputContent, setInputContent] = useState("");
  const [format, setFormat] = useState("Bullet Points");

  const { completion, complete, isLoading, error } = useCompletion({
    api: "/api/summarize",
    streamProtocol: "text",
  });

  const isInputInvalid =
    (activeTab === "text" && !inputContent.trim()) ||
    (activeTab === "file" && !selectedFile) ||
    (activeTab === "url" && !isValidHttpUrl(targetUrl));

  const handleGenerate = async () => {
    if (isInputInvalid) return;

    if (activeTab === "text") {
      await complete(inputContent, { body: { format } });
      return;
    }

    if (activeTab === "file" && selectedFile) {
      if (isPdfFile(selectedFile)) {
        const base64Data = await fileToBase64(selectedFile);
        await complete("Summarize this document.", {
          body: {
            format,
            file: { data: base64Data, mediaType: "application/pdf" },
          },
        });
      } else {
        const textContent = await selectedFile.text();
        await complete(textContent, { body: { format } });
      }
      return;
    }

    if (activeTab === "url") {
      await complete("Summarize this webpage.", {
        body: { format, url: targetUrl.trim() },
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-9rem)] overflow-hidden">
      <section className="glass-panel rounded-2xl p-6 flex flex-col h-full min-h-0 overflow-hidden">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-800 mb-4">
          What are we summarizing?
        </h1>

        <InputTabs activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="flex-1 flex min-h-0 overflow-y-auto my-4 pr-1">
          {activeTab === "text" && (
            <textarea
              className="w-full h-full glass-input p-4 resize-none"
              placeholder="Paste your article, notes, or transcript here..."
              value={inputContent}
              onChange={(e) => setInputContent(e.target.value)}
            />
          )}
          {activeTab === "url" && (
            <UrlInput url={targetUrl} onUrlChange={setTargetUrl} />
          )}
          {activeTab === "file" && (
            <FileUpload
              selectedFile={selectedFile}
              onFileSelect={setSelectedFile}
            />
          )}
        </div>

        <ActionControls
          format={format}
          onFormatChange={setFormat}
          onGenerate={handleGenerate}
          isLoading={isLoading}
          isDisabled={isInputInvalid}
        />
      </section>

      <OutputPanel
        completion={completion}
        isLoading={isLoading}
        errorMessage={getReadableError(error)}
        onRetry={handleGenerate}
      />
    </div>
  );
}
