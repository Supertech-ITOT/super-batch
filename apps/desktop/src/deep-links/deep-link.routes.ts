import type { DeepLinkRoute } from "./deep-link.types";

const hostname = process.env.HOSTNAME ?? "localhost";
const port = parseInt(process.env.PORT ?? "3030", 10);

const baseUrl = `http://${hostname}:${port}`;

export const DEEP_LINK_ROUTES: Record<string, DeepLinkRoute> = {
    check: {
        path: "check",
        buildUrl: (id) => `${baseUrl}/Batch/check/?id=${id}`,
    },

    view: {
        path: "view",
        buildUrl: (id) => `${baseUrl}/Batch/view/?id=${id}`,
    },

};