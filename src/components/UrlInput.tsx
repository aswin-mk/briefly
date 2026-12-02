'use client';

import { useState } from 'react';
import { Link2, X } from 'lucide-react';
import { isValidHttpUrl } from '@/utils/url';

interface UrlInputProps {
    url: string;
    onUrlChange: (value: string) => void;
}

export default function UrlInput({ url, onUrlChange }: UrlInputProps) {
    const [touched, setTouched] = useState(false);

    const showValidationError =
        touched && url.trim().length > 0 && !isValidHttpUrl(url);

    return (
        <div className="w-full h-full flex flex-col justify-center gap-3">
            <div className="relative flex items-center">
                <Link2
                    size={18}
                    className="absolute left-4 text-slate-400 pointer-events-none"
                />
                <input
                    type="url"
                    value={url}
                    onChange={(e) => onUrlChange(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder="https://example.com/article-to-summarize"
                    className="w-full glass-input pl-11 pr-10 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                {url && (
                    <button
                        type="button"
                        onClick={() => {
                            onUrlChange('');
                            setTouched(false);
                        }}
                        className="absolute right-3 p-1 rounded-lg hover:bg-white/30 text-slate-500 transition-colors"
                        title="Clear URL"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {showValidationError ? (
                <p className="text-xs text-red-600 px-1">
                    Enter a valid URL starting with http:// or https://
                </p>
            ) : (
                <p className="text-xs text-slate-500 px-1">
                    Works best with articles, blog posts, and public documentation pages.
                </p>
            )}
        </div>
    );
}