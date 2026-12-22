
export const SIDEBAR_WIDTH = {
    open: 224,
    closed: 52,
} as const;

export const SIDEBAR_TRANSITION = {
    web: {
        type: "spring" as const,
        stiffness: 260,
        damping: 30,
        mass: 0.8,
    },
    electron: {
        type: "tween" as const,
        duration: 0.18,
        ease: "easeOut" as const,
    },
} as const;

export const SIDEBAR_ANIMATION = {
    item: {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
    },
    label: {
        initial: { opacity: 0, x: -8 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -8 },
    },
    itemTransition: {
        duration: 0.2,
        ease: "easeOut" as const,
    },
    labelTransition: {
        duration: 0.18,
    },
    userTransition: {
        duration: 0.15,
    },
} as const;
