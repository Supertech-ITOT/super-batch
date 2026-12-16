import { forwardRef } from "react";
import { LucideIcon } from "lucide-react";

type WindowControlButtonProps = Omit<React.ComponentPropsWithoutRef<"button">, "onClick"> & {
  icon: LucideIcon;
  onClick?: () => void;
  label: string;
  size?: number;
  width?: string;
  danger?: boolean;
  badgeCount?: number;
};

const WindowControlButton = forwardRef<HTMLButtonElement, WindowControlButtonProps>(
  ({ icon: Icon, onClick, label, size = 16, width = "w-10", danger = false, badgeCount = 0, className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={`relative flex h-full ${width} items-center justify-center transition-colors ${
          danger ? "hover:bg-destructive hover:text-white" : "hover:bg-background"
        } ${className ?? ""}`}
        aria-label={label}
        title={label}
        {...props}
      >
        <Icon size={size} />

        {badgeCount > 0 && (
          <span className="absolute -right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
            {badgeCount}
          </span>
        )}
      </button>
    );
  },
);

WindowControlButton.displayName = "WindowControlButton";

export default WindowControlButton;
