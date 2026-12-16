export type MappingItem = {
    sourceId: number;
    sourceName: string;
    targetId?: number | null;
    autoMapped?: boolean;
};

export type MappingOption = {
    value: number;
    label: string;
};

export type MappingProps = {
    value: MappingItem[];
    onChange: (value: MappingItem[]) => void;
    options: MappingOption[];
    sourceLabel?: string;
    targetLabel?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    loading?: boolean;
};

export type MappingRowProps = {
    item: MappingItem;
    allMappings: MappingItem[];
    options: MappingOption[];
    loading?: boolean;
    placeholder: string;
    searchPlaceholder: string;
    onUpdate: (id: number, targetId: number) => void;
};