"use client";

import { useEffect, useState } from "react";
import { AppWindow, MonitorCog, Power } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/common/components/ui/switch";
import { Label } from "@/common/components/ui/label";
import { DesktopSettings } from "@/common/types/electron";

export default function AppDesktopCard() {
    const [mounted, setMounted] = useState(false);
    const [isDesktop, setIsDesktop] = useState(false);
    const [settings, setSettings] = useState<DesktopSettings>({
        minimizeToTray: true,
        autoLaunch: true,
    });
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        let active = true;
        setMounted(true);
        const bridge = window.desktopSettings;
        if (!bridge) {
            setIsDesktop(false);
            return;
        }
        setIsDesktop(true);
        bridge
            .get()
            .then((current) => {
                if (active) setSettings(current);
            })
            .catch(() => {
                if (active) toast.error("Failed to load desktop preferences.");
            });
        return () => {
            active = false;
        };
    }, []);

    if (!mounted || !isDesktop) {
        return null;
    }

    const handleToggle = async (key: keyof DesktopSettings, value: boolean) => {
        const bridge = window.desktopSettings;
        if (!bridge || isUpdating) return;

        const previous = settings;
        setSettings((prev) => ({ ...prev, [key]: value }));
        setIsUpdating(true);

        try {
            const updated = await bridge.update({ [key]: value });
            setSettings(updated);
            toast.success("Desktop preference saved.");
        } catch {
            setSettings(previous);
            toast.error("Failed to update desktop preference.");
        } finally {
            setIsUpdating(false);
        }
    };

    const items = [
        {
            key: "minimizeToTray" as const,
            title: "Stay in System Tray on Close",
            description: "Keep SuperBatch running in the Windows system tray when the window is closed.",
            icon: AppWindow,
            checked: settings.minimizeToTray,
        },
        {
            key: "autoLaunch" as const,
            title: "Start Automatically on PC Startup",
            description: "Launch SuperBatch automatically when Windows starts.",
            icon: Power,
            checked: settings.autoLaunch,
        },
    ];

    return (
        <div className="overflow-hidden rounded-2xl border bg-card">
            <div className="flex items-center gap-3 border-b bg-muted/20 p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <MonitorCog className="size-5" />
                </div>

                <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold">Desktop Behavior</h2>
                    <p className="truncate text-xs text-muted-foreground">
                        Control system tray and startup behavior
                    </p>
                </div>
            </div>

            <div className="divide-y">
                {items.map(({ key, title, description, icon: Icon, checked }) => (
                    <div
                        key={key}
                        className="flex items-center justify-between gap-4 px-4 py-3.5"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Icon className="size-4" />
                            </div>
                            <div className="min-w-0">
                                <Label
                                    htmlFor={`desktop-${key}`}
                                    className="cursor-pointer text-sm font-medium"
                                >
                                    {title}
                                </Label>
                                <p className="text-xs text-muted-foreground">{description}</p>
                            </div>
                        </div>

                        <Switch
                            id={`desktop-${key}`}
                            checked={checked}
                            disabled={isUpdating}
                            onCheckedChange={(value) => void handleToggle(key, value)}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
