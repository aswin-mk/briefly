"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCompletion } from "@ai-sdk/react";
import { fileToBase64, isPdfFile } from "@/utils/file";
import { isValidHttpUrl } from "@/utils/url";
import { getReadableError } from "@/utils/error";
import { getLibrary, getSettings, saveSummaryToLibrary } from "@/utils/storage";
import { DEFAULT_SETTINGS, UserSettings } from "@/types/briefly";
import InputTabs, { InputTab } from "@/components/InputTabs";
import ActionControls from "@/components/ActionControls";
import OutputPanel from "@/components/OutputPanel";
import FileUpload from "@/components/FileUpload";
import UrlInput from "@/components/UrlInput";

function WorkspaceContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<InputTab>("text");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetUrl, setTargetUrl] = useState("");
  const [inputContent, setInputContent] = useState("");

  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [format, setFormat] = useState<string>(DEFAULT_SETTINGS.defaultFormat);
  const [savedOutput, setSavedOutput] = useState<string>("");

  useEffect(() => {
    const loadedSettings = getSettings();
    setSettings(loadedSettings);
    setFormat(loadedSettings.defaultFormat);

    const summaryId = searchParams.get("id");
    if (summaryId) {
      const match = getLibrary().find((item) => item.id === summaryId);
      if (match) setSavedOutput(match.summary);
    }
  }, [searchParams]);

  const { completion, complete, isLoading, error } = useCompletion({
    api: "/api/summarize",
    streamProtocol: "text",
    onFinish: (_prompt, finalCompletion) => {
      setSavedOutput(finalCompletion);
      if (!settings.autoSaveToLibrary || !finalCompletion.trim()) return;

      const sourceLabel =
        activeTab === "url"
          ? targetUrl.trim()
          : activeTab === "file" && selectedFile
            ? selectedFile.name
            : "Pasted Text";

      const title =
        finalCompletion
          .split("\n")
          .map((l) => l.replace(/^[#*\s-]+/, "").trim())
          .find(Boolean) || sourceLabel;

      saveSummaryToLibrary({
        id: crypto.randomUUID(),
        title: title.slice(0, 80),
        sourceType: activeTab,
        sourceLabel,
        format,
        summary: finalCompletion,
        createdAt: new Date().toISOString(),
      });
    },
  });

  const isInputInvalid =
    (activeTab === "text" && !inputContent.trim()) ||
    (activeTab === "file" && !selectedFile) ||
    (activeTab === "url" && !isValidHttpUrl(targetUrl));

  const handleGenerate = async () => {
    if (isInputInvalid) return;
    setSavedOutput("");

    const sharedBody = {
      format,
      summaryLength: settings.summaryLength,
      customInstructions: settings.customInstructions,
    };

    if (activeTab === "text") {
      await complete(inputContent, { body: sharedBody });
      return;
    }

    if (activeTab === "file" && selectedFile) {
      if (isPdfFile(selectedFile)) {
        const base64Data = await fileToBase64(selectedFile);
        await complete("Summarize this document.", {
          body: {
            ...sharedBody,
            file: { data: base64Data, mediaType: "application/pdf" },
          },
        });
      } else {
        const textContent = await selectedFile.text();
        await complete(textContent, { body: sharedBody });
      }
      return;
    }

    if (activeTab === "url") {
      await complete("Summarize this webpage.", {
        body: { ...sharedBody, url: targetUrl.trim() },
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-9rem)] overflow-hidden">
      <section className="glass-panel rounded-4xl corner-squircle p-6 flex flex-col h-full min-h-0 overflow-hidden">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-800 mb-4">
          What are we summarizing?
        </h1>

        <InputTabs activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="flex-1 flex min-h-0 overflow-y-auto my-4 pr-1">
          {activeTab === "text" && (
            <textarea
              className="w-full h-full glass-input p-4 resize-none "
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
        completion={isLoading ? completion : savedOutput || completion}
        isLoading={isLoading}
        errorMessage={getReadableError(error)}
        onRetry={handleGenerate}
      />
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={null}>
      <WorkspaceContent />
    </Suspense>
  );
}
