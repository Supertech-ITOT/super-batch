"use client";

import { motion } from "framer-motion";

import { useIsElectron } from "../../hooks/use-is-electron";
import { useSidebar } from "./sidebar-provider";
import { useGetCurrentUser } from "@/features/manager/user/hooks/use-user";

import SidebarNavigation from "./sidebar-navigation";
import SidebarUserMenu from "./sidebar-user-menu";

import { SIDEBAR_WIDTH, SIDEBAR_TRANSITION } from "./sidebar.constants";
import SidebarThemeToggle from "./sidebar-theme-toggle";
import { Separator } from "../ui/separator";

export default function SideBar() {
  const { open, setOpen } = useSidebar();
  const isElectron = useIsElectron();

  const { data: user, isLoading: userIsLoading } = useGetCurrentUser();

  const loading = userIsLoading || !user;

  return (
    <motion.aside
      initial={false}
      animate={{
        width: open ? SIDEBAR_WIDTH.open : SIDEBAR_WIDTH.closed,
      }}
      transition={isElectron ? SIDEBAR_TRANSITION.electron : SIDEBAR_TRANSITION.web}
      className={`m-2! z-50 flex h-[calc(100%-1rem)] shrink-0 flex-col overflow-hidden rounded-2xl border bg-card/95 shadow-xs supports-backdrop-filter:bg-card/80 ${
        isElectron ? "" : "backdrop-blur-md"
      } ${loading ? "p-0" : open ? "p-2" : "p-1.5"}`}
      style={{
        willChange: "width",
      }}
    >
      {loading ? (
        <div className="h-full w-full" />
      ) : (
        <>
          <SidebarNavigation open={open} isElectron={isElectron} permissions={user.permissions} setOpen={setOpen} />
          <div className="mt-auto shrink-0 pt-2">
            <SidebarThemeToggle open={open} />
            <Separator className="my-2" />
            <SidebarUserMenu open={open} user={user} />
          </div>
        </>
      )}
    </motion.aside>
  );
}
