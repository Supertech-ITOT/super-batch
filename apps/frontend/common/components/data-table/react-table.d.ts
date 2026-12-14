import "@tanstack/react-table";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> {
    align?: "left" | "center" | "right";
    inlineEditor?: "text" | "select";
    required?: boolean;
    error?: string;
    validate?: (value: unknown) => boolean;
    options?: {
      label: string;
      value: string | number;
    }[];
  }
}

export {};
