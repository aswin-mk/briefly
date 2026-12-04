"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Library, Settings } from "lucide-react";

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

      {/* Mobile Bottom Dock */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm">
        <nav className="glass-panel px-6 py-4 flex justify-between items-center text-slate-600">
          {NAV_ITEMS.map(({ href, mobileLabel, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  isActive ? "text-indigo-600" : "hover:text-slate-900"
                }`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{mobileLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
