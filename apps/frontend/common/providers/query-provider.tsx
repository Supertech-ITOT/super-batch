"use client";

import { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools, } from "@tanstack/react-query-devtools";
import { queryClient } from "@/common/lib/query-client";

interface Props { children: ReactNode; }

export default function QueryProvider({ children, }: Props) {
    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {process.env.NODE_ENV === "development" && (
                <ReactQueryDevtools initialIsOpen={false} />
            )}
        </QueryClientProvider>
    );
}