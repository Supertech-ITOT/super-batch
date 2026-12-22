"use client";

import { useEffect, useState, useCallback } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/common/lib/utils";

type Props = {
  open: boolean;
};

const THEMES = [
  { label: "System", value: "system", icon: Monitor },
  { label: "Light", value: "light", icon: Sun },
  { label: "Dark", value: "dark", icon: Moon },
] as const;

export default function SidebarThemeToggle({ open }: Props) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  if (!mounted) return null;

  const ActiveIcon = resolvedTheme === "dark" ? Moon : Sun;

  // Collapsed sidebar: Light/Dark toggle
  if (!open) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        title={`Switch to ${resolvedTheme === "dark" ? "Light" : "Dark"} mode`}
        aria-label="Toggle theme"
        className="mx-auto flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
      >
        <ActiveIcon className="size-4" />
      </button>
    );
  }

  // Expanded sidebar: System, Light, Dark
  return (
    <div className="grid grid-cols-3 gap-0.5 rounded-xl bg-muted/60 p-0.5">
      {THEMES.map((item) => {
        const Icon = item.icon;
        const isActive = theme === item.value;

        return (
          <button
            key={item.value}
            type="button"
            onClick={() => setTheme(item.value)}
            aria-pressed={isActive}
            className={cn(
              "flex h-7 items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-medium transition-colors",
              isActive ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5 shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
