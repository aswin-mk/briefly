"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Library, Settings, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  {
    href: "/workspace",
    label: "Workspace",
    mobileLabel: "Summarize",
    icon: Home,
  },
  { href: "/history", label: "Library", mobileLabel: "Library", icon: Library },
  {
    href: "/settings",
    label: "Settings",
    mobileLabel: "Settings",
    icon: Settings,
  },
];

export default function NavBar() {
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileNavRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        mobileNavRef.current &&
        !mobileNavRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:flex justify-between items-center p-6 max-w-7xl mx-auto w-full z-10">
        <Link
          href="/workspace"
          className="text-xl font-bold tracking-tight text-slate-800"
        >
          Briefly.
        </Link>
        <nav className="glass-panel px-6 py-2 flex gap-8 text-sm font-medium">
          {NAV_ITEMS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`transition-colors ${
                  isActive
                    ? "text-indigo-600 font-semibold"
                    : "text-slate-600 hover:text-indigo-600"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Mobile Floating Logo Trigger & Upward Dropdown */}
      <div ref={mobileNavRef} className="md:hidden fixed bottom-6 right-6 z-50">
        {mobileMenuOpen && (
          <nav className="absolute bottom-full right-0 mb-3 w-48 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-2 shadow-lg shadow-indigo-950/10 space-y-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-white-10 text-indigo-700 font-semibold"
                      : "text-slate-700  hover:text-slate-900"
                  }`}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        )}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
          className="h-12 px-4 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 shadow-lg shadow-indigo-950/15 flex items-center justify-center text-slate-800 font-bold tracking-tight active:scale-95 transition-all"
        >
          {mobileMenuOpen ? <X size={18} className="text-indigo-600" /> : "Br."}
        </button>
      </div>
    </>
  );
}
