"use client";

import { useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { cn } from "@/common/lib/utils";
import { LucideIcon } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/common/components/ui/carousel";

export interface TabItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

interface CommonTabsProps {
  tabs: TabItem[];
  className?: string;
}

const normalizePath = (path: string) => path.replace(/\/+$/, "") || "/";

export default function CommonTabs({ tabs, className }: CommonTabsProps) {
  const pathname = usePathname();
  const layoutId = useId();
  const currentPath = normalizePath(pathname);

  return (
    <nav
      aria-label="Section navigation"
      className={cn("flex h-10 w-full max-w-full items-center rounded-2xl border bg-card/85 p-1 shadow-xs backdrop-blur-md", className)}
    >
      <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
        <CarouselContent className="-ml-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = currentPath === normalizePath(tab.path);

            return (
              <CarouselItem key={tab.path} className="basis-auto pl-1">
                <Link
                  href={tab.path}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-8.5 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-xs font-medium transition-colors sm:text-[13px]",
                    active ? "text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`common-tab-pill-${layoutId}`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 z-0 rounded-xl border border-primary/20 bg-primary/10 shadow-xs"
                    />
                  )}

                  <Icon
                    className={cn(
                      "relative z-10 size-3.5 shrink-0 transition-transform duration-200",
                      active ? "text-primary" : "group-hover:scale-105",
                    )}
                  />

                  <span className="relative z-10">{tab.label}</span>
                </Link>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
    </nav>
  );
}
