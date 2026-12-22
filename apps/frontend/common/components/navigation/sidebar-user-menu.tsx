"use client";

import { useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronUp, LogOut, Loader } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Separator } from "../ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { cn } from "@/common/lib/utils";

import { showApiError } from "@/common/lib/show-api-error";
import { useLogout } from "@/features/manager/auth/hooks/use-auth";
import { ConfigurationRoutes } from "@/features/manager/module/types/module.types";

import SessionCard from "../session-card";
import UserAvatar from "../user-avatar";
import { SIDEBAR_ANIMATION } from "./sidebar.constants";

type Props = {
  open: boolean;
  user: {
    name?: string | null;
    roleName?: string | null;
  };
};

export default function SidebarUserMenu({ open, user }: Props) {
  const router = useRouter();
  const { mutateAsync: logout, isPending: logoutIsPending } = useLogout();
  const onLogout = useCallback(async () => {
    try {
      const res = await logout();
      toast.success(res.message ?? "LogOut Success");
      router.replace("/");
    } catch (error) {
      showApiError(error);
    }
  }, [logout, router]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full items-center rounded-xl transition-colors hover:bg-muted/70 focus:outline-none",
            open ? "justify-between gap-2 p-1.5" : "justify-center p-0.5",
          )}
        >
          <div className={cn("flex min-w-0 items-center", open && "gap-2.5")}>
            <UserAvatar name={user.name ?? ""} className="size-8 shrink-0 border" />

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={SIDEBAR_ANIMATION.label.initial}
                  animate={SIDEBAR_ANIMATION.label.animate}
                  exit={SIDEBAR_ANIMATION.label.exit}
                  transition={SIDEBAR_ANIMATION.userTransition}
                  className="flex min-w-0 flex-col text-left leading-tight"
                >
                  <span className="truncate text-xs font-semibold text-foreground">{user.name ?? "-"}</span>
                  <span className="truncate text-[11px] text-muted-foreground">{user.roleName ?? "-"}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {open && <ChevronUp className="size-3.5 shrink-0 text-muted-foreground" />}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent side="right" align="end" className="w-62 rounded-xl p-2">
        <SessionCard />

        <Separator className="my-2" />

        {ConfigurationRoutes.map((route) => {
          const Icon = route.icon;

          return (
            <DropdownMenuItem key={route.path} asChild>
              <Link href={route.path} className="flex cursor-pointer items-center">
                <Icon className="mr-2 size-4" />
                {route.label}
              </Link>
            </DropdownMenuItem>
          );
        })}

        <DropdownMenuItem onClick={onLogout} disabled={logoutIsPending} className="cursor-pointer text-destructive">
          {logoutIsPending ? (
            <Loader className="size-4 animate-spin" />
          ) : (
            <>
              <LogOut className="mr-2 size-4" />
              Logout
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
