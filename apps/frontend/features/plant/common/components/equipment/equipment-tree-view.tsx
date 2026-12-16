"use client";

import { useState } from "react";
import { Skeleton } from "@/common/components/ui/skeleton";
import TreeView from "../tree/tree-view";
import TreeSearch from "../tree/tree-search";
import { useFilterTree } from "../../hooks/use-filter-tree";
import FeedbackState from "@/common/components/feedback-state";
import { useEquipmentHierarchy } from "../../hooks/use-equipment-hierarchy";
import { addParentIds, EquipmentHierarchyResponse } from "../../types/equipment-hierarchy-types";
import { EQUIPMENT_TREE_CONFIG } from "./equipment-tree-config";

type EquipmentTreeViewProps = {
  onEquipmentSelect: (equipment: EquipmentHierarchyResponse) => void;
  onControlModuleSelect: (controlModule: EquipmentHierarchyResponse) => void;
};

export default function EquipmentTreeView({ onEquipmentSelect, onControlModuleSelect }: EquipmentTreeViewProps) {
  const { data, isLoading, isError } = useEquipmentHierarchy();

  const hierarchy = data ? addParentIds(data) : [];

  const [selectedNodeKey, setSelectedNodeKey] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filteredData = useFilterTree<EquipmentHierarchyResponse>(hierarchy, search);

  if (isLoading) return <Skeleton className="h-full" />;

  if (isError) return <FeedbackState variant="error" />;

  if (!data?.length) return <FeedbackState variant="empty" />;

  return (
    <div className="flex  h-full w-full flex-col overflow-hidden">
      <TreeSearch onSearch={setSearch} />

      <div className="flex-1 space-y-1 overflow-y-auto scrollbar-none">
        {filteredData.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">No matching nodes found.</div>
        ) : (
          <TreeView<EquipmentHierarchyResponse>
            data={filteredData}
            config={EQUIPMENT_TREE_CONFIG}
            selectedNodeKey={selectedNodeKey}
            onNodeClick={(node) => {
              setSelectedNodeKey(`${node.type}-${node.id}`);

              if (node.type === "equipment") {
                onEquipmentSelect(node);
              }

              if (node.type === "controlModule") {
                onControlModuleSelect(node);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
