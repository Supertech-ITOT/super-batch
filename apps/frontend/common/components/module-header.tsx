"use client";

import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/common/components/ui/button";
import { ConfigurationRoutes, OperationRoutes } from "@/features/manager/module/types/module.types";
import { ChevronLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { ModuleBreadcrumb } from "./module-breadcrumb";
import { useGetCurrentUser } from "@/features/manager/user/hooks/use-user";
import Link from "next/link";
import UserAvatar from "./user-avatar";
import { useIsElectron } from "../hooks/use-is-electron";
import { useSidebar } from "./navigation/sidebar-provider";
import { useIsMobile } from "../hooks/use-mobile";

export default function ModuleHeader() {
  const { open } = useSidebar();
  const isMobile = useIsMobile();
  const router = useRouter();
  const isElectron = useIsElectron();
  const pathname = usePathname();
  const getBasePath = (path: string) => "/" + path.split("/")[1];
  const routes = [...OperationRoutes, ...ConfigurationRoutes];
  const current = routes.find((route) => getBasePath(pathname) === getBasePath(route.path));
  const { data: user } = useGetCurrentUser();

  if (!current) return null;

  const Icon = current.icon;
  const normalize = (path: string) => path.replace(/\/+$/, "") || "/";
  const isRoot = normalize(pathname) === normalize(current.path);

  const positionClass = isMobile
    ? isElectron
      ? "top-10 left-1.5 right-5"
      : "top-2 left-1.5 right-1.5"
    : `${isElectron ? "top-10" : "top-2"} ${open ? "left-[248px] right-6" : "left-[76px] right-6"}`;

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed ${positionClass} z-40 h-16 rounded-2xl border bg-card/90 px-2.5 shadow-xs backdrop-blur-md supports-backdrop-filter:bg-card/80 sm:px-3.5 transition-[left,right,top] duration-300`}
    >
      <div className="flex h-full items-center gap-2 sm:gap-3">
        {/* Back Button */}
        <AnimatePresence initial={false} mode="popLayout">
          {!isRoot && (
            <motion.div
              key="back-btn"
              initial={{ opacity: 0, scale: 0.8, x: -6 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              className="shrink-0"
            >
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.back()}
                className="size-9 rounded-xl bg-background/80 shadow-xs"
                aria-label="Go back"
              >
                <ChevronLeft className="size-4.5" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Module Content */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.path}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3"
          >
            <motion.div
              initial={{ scale: 0.85, rotate: -6 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 sm:size-10"
            >
              <Icon className="size-5 text-primary sm:size-5.5" />
            </motion.div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-none">
                <h1 className="truncate text-sm font-bold leading-tight text-primary sm:text-base">
                  {current.label}
                </h1>
                <div className="hidden sm:block">
                  <ModuleBreadcrumb />
                </div>
              </div>

              <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground sm:text-xs">
                {current.description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Mobile Profile Avatar */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          className="block shrink-0 sm:hidden"
        >
          <Link href="/Setting/profile" aria-label="Profile settings">
            <UserAvatar name={user?.name ?? ""} className="size-9! border" />
          </Link>
        </motion.div>
      </div>
    </motion.header>
  );
}
