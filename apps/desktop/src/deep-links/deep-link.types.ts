export interface DeepLinkRoute {
    path: string;
    buildUrl: (id: number) => string;
}

export interface ParsedDeepLink {
    route: string;
    id: number;
    url: string;
}