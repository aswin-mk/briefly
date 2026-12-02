'use client';

import { useRef, useState, ChangeEvent, DragEvent } from 'react';
import { FileText, X } from 'lucide-react';
import { validateFile } from '@/utils/file';

interface FileUploadProps {
    selectedFile: File | null;
    onFileSelect: (file: File | null) => void;
}

export default function FileUpload({
    selectedFile,
    onFileSelect,
}: FileUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [fileError, setFileError] = useState<string | null>(null);

    const processFile = (file: File) => {
        const error = validateFile(file);
        if (error) {
            setFileError(error);
            return;
        }
        setFileError(null);
        onFileSelect(file);
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) processFile(file);
    };

    const handleClear = () => {
        setFileError(null);
        onFileSelect(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="w-full h-full flex flex-col gap-2">
            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md"
                onChange={handleFileChange}
                className="hidden"
            />

            {!selectedFile ? (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`w-full h-full glass-input border-dashed border-2 flex flex-col items-center justify-center text-slate-500 gap-3 cursor-pointer transition-colors ${isDragging
                            ? 'border-indigo-500 bg-indigo-50/30'
                            : 'hover:bg-white/10'
                        }`}
                >
                    <FileText size={32} className="opacity-50" />
                    <p className="text-sm">Tap or drag to upload PDF / TXT</p>
                    <span className="text-xs opacity-60">Max 4 MB</span>
                </div>
            ) : (
                <div className="w-full h-full glass-input p-6 flex flex-col items-center justify-center gap-3 relative">
                    <button
                        type="button"
                        onClick={handleClear}
                        className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-white/30 text-slate-500 transition-colors"
                        title="Remove file"
                    >
                        <X size={16} />
                    </button>
                    <FileText size={36} className="text-indigo-600" />
                    <p className="text-sm font-medium text-slate-800 text-center break-all">
                        {selectedFile.name}
                    </p>
                    <span className="text-xs text-slate-500">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                    </span>
                </div>
            )}

            {fileError && <p className="text-xs text-red-600 px-1">{fileError}</p>}
        </div>
    );
}