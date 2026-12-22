"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ModuleType, OperationRoutes } from "@/features/manager/module/types/module.types";
import { useGetCurrentUser } from "@/features/manager/user/hooks/use-user";
import { Skeleton } from "../ui/skeleton";

export default function BottomNavigation() {
  const pathname = usePathname();
  const getBasePath = (path: string) => "/" + path.split("/")[1];
  const { data: user, isLoading: userIsLoading } = useGetCurrentUser();

  const hasReadPermission = (module?: ModuleType) => {
    if (!module) return true;
    return user?.permissions?.some((p) => p.moduleName === module && p.access);
  };

  const loading = userIsLoading || !user;

  if (loading) {
    return (
      <nav className="fixed inset-x-0 bottom-0 z-50 w-full px-2 pb-[max(6px,env(safe-area-inset-bottom))] md:hidden">
        <Skeleton className="h-12 w-full rounded-2xl border bg-card/80 shadow-sm backdrop-blur-xl" />
      </nav>
    );
  }

  const routes = OperationRoutes.filter((route) => hasReadPermission(route.module) && !route.hide);

  return (
    <nav aria-label="Bottom navigation" className="fixed inset-x-0 bottom-0 z-50 w-full px-2 pb-[max(6px,env(safe-area-inset-bottom))] md:hidden">
      <div className="mx-auto w-full max-w-full overflow-x-auto scrollbar-none rounded-2xl border bg-card/85 p-1 shadow-md backdrop-blur-xl">
        <div className="flex min-w-full items-center gap-0.5">
          {routes.map((item) => {
            const Icon = item.icon;
            const active = getBasePath(pathname) === getBasePath(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className="relative flex h-10 min-w-12 flex-1 shrink-0 flex-col items-center justify-center rounded-xl px-1.5 transition-colors"
              >
                {active && (
                  <motion.div
                    layoutId="bottom-nav-active"
                    className="absolute inset-0 rounded-xl bg-primary shadow-sm shadow-primary/30"
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 35,
                      mass: 0.8,
                    }}
                  >
                    <div className="absolute inset-0 rounded-xl bg-linear-to-b from-white/25 via-white/5 to-transparent" />
                  </motion.div>
                )}

                <Icon className={`relative z-10 size-4.5 transition-colors duration-200 ${active ? "text-white" : "text-muted-foreground"}`} />
                <span
                  className={`relative z-10 mt-0.5 max-w-14 truncate text-[9px] font-medium leading-none transition-colors duration-200 ${
                    active ? "text-white" : "text-muted-foreground"
                  }`}
                >
                  {item.short}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
