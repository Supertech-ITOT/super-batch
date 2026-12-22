"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { OperationRoutes } from "@/features/manager/module/types/module.types";
import { PermissionResponse } from "@/features/manager/permission/types/permission.types";
import { cn } from "@/common/lib/utils";

import { SIDEBAR_ANIMATION } from "./sidebar.constants";

type Props = {
  open: boolean;
  isElectron: boolean;
  permissions: PermissionResponse[];
  setOpen: (open: boolean) => void;
};

export default function SidebarNavigation({ open, isElectron, permissions, setOpen }: Props) {
  const pathname = usePathname();

  const routes = OperationRoutes.filter((route) => {
    if (route.hide) return false;
    if (!route.module) return true;

    return permissions?.some((permission) => permission.moduleName === route.module && permission.access);
  });

  const getBasePath = (path: string) => "/" + path.split("/")[1];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Header / Collapse Toggle */}
      {open ? (
        <div className="mb-1.5 flex shrink-0 items-center justify-between px-1.5 pt-0.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Operations
          </span>

          {!isElectron && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="size-4" />
            </button>
          )}
        </div>
      ) : (
        !isElectron && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mx-auto mb-1.5 flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        )
      )}

      {/* Navigation Links */}
      <nav aria-label="Primary navigation" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto scrollbar-none">
        <AnimatePresence initial={false}>
          {routes.map((route, index) => {
            const Icon = route.icon;
            const active = getBasePath(pathname) === getBasePath(route.path);

            return (
              <motion.div
                key={route.path}
                initial={SIDEBAR_ANIMATION.item.initial}
                animate={SIDEBAR_ANIMATION.item.animate}
                exit={SIDEBAR_ANIMATION.item.exit}
                transition={{
                  ...SIDEBAR_ANIMATION.itemTransition,
                  delay: isElectron ? 0 : index * 0.02,
                }}
              >
                <Link
                  href={route.path}
                  title={!open ? route.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center rounded-xl text-[13px] font-medium transition-colors duration-150",
                    open ? "gap-2.5 px-2.5" : "mx-auto w-9 justify-center px-0",
                    active
                      ? "bg-primary text-white shadow-xs"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.span
                        initial={SIDEBAR_ANIMATION.label.initial}
                        animate={SIDEBAR_ANIMATION.label.animate}
                        exit={SIDEBAR_ANIMATION.label.exit}
                        transition={SIDEBAR_ANIMATION.labelTransition}
                        className="truncate whitespace-nowrap"
                      >
                        {route.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </nav>
    </div>
  );
}
