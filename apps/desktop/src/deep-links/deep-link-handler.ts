import { PROTOCOL } from "../config";
import { navigateToUrl, showMainWindow } from "../window/window-manager";
import { parseDeepLink } from "./deep-link.parser";

export function handleDeepLink(deepLink: string): void {
    const parsed = parseDeepLink(deepLink);

    if (!parsed) {
        console.warn("Invalid SuperBatch deep link:", deepLink);
        return;
    }

    void navigateToUrl(parsed.url);
}

export function handleSecondInstance(argv: string[]): void {
    const deepLink = argv.find((arg) =>
        arg.toLowerCase().startsWith(`${PROTOCOL}://`)
    );

    if (deepLink) {
        handleDeepLink(deepLink);
    } else {
        showMainWindow();
    }
}

export function getInitialDeepLink(argv: string[]): string | undefined {
    return argv.find((arg) =>
        arg.toLowerCase().startsWith(`${PROTOCOL}://`)
    );
}