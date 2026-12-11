import { DEEP_LINK_ROUTES } from "./deep-link.routes";
import type { ParsedDeepLink } from "./deep-link.types";

const PROTOCOL = "superbatch";

export function parseDeepLink(deepLink: string): ParsedDeepLink | null {
    try {
        const url = new URL(deepLink);

        if (
            url.protocol !== `${PROTOCOL}:` ||
            url.hostname.toLowerCase() !== "batch"
        ) {
            return null;
        }

        const segments = url.pathname.split("/").filter(Boolean);
        const routeName = segments[0]?.toLowerCase();

        if (!routeName) return null;

        const route = DEEP_LINK_ROUTES[routeName];

        if (!route) return null;

        const rawId = segments[1] ?? url.searchParams.get("id");

        if (!rawId || !/^\d+$/.test(rawId)) return null;

        const id = Number(rawId);

        if (!Number.isSafeInteger(id) || id <= 0) return null;

        return {
            route: routeName,
            id,
            url: route.buildUrl(id),
        };
    } catch {
        return null;
    }
}