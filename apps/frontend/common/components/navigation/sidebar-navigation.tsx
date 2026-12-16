"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { OperationRoutes } from "@/features/manager/module/types/module.types";
import { PermissionResponse } from "@/features/manager/permission/types/permission.types";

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
    <>
      {open && (
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-semibold uppercase">Operation</h1>

          {!isElectron && (
            <button onClick={() => setOpen(false)} className="rounded-sm p-2 text-muted-foreground" aria-label="Collapse sidebar">
              <PanelLeftClose className="size-5" />
            </button>
          )}
        </div>
      )}

      <div className="m-1 flex flex-col space-y-2">
        {!open && !isElectron && (
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-muted-foreground" aria-label="Expand sidebar">
            <PanelLeftOpen className="size-5" />
          </button>
        )}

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
                  delay: isElectron ? 0 : index * 0.025,
                }}
              >
                <Link
                  href={route.path}
                  title={!open ? route.label : undefined}
                  className={`flex flex-row items-end gap-2 rounded-xl px-2 py-2 text-sm text-muted-foreground transition-colors duration-200 ${
                    active ? "bg-primary text-white" : "hover:bg-background hover:shadow"
                  }`}
                >
                  <Icon className="size-5 shrink-0" />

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
      </div>
    </>
  );
}
