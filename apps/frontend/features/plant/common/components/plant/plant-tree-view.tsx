"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addParentIds, DialogType, PlantHierarchyResponse } from "../../types/plant-hierarchy.types";
import { usePlantHierarchy } from "../../hooks/use-plant-hierarchy";
import { useFilterTree } from "../../hooks/use-filter-tree";
import { Skeleton } from "@/common/components/ui/skeleton";
import TreeView from "../tree/tree-view";
import TreeSearch from "../tree/tree-search";
import TreeDialogs from "./plant-dialogs";
import { PLANT_TREE_CONFIG } from "./plant-tree-config";
import FeedbackState from "@/common/components/feedback-state";
import { PLANT_TREE_ACTIONS } from "./plant-tree-action";

export default function PlantTreeView() {
  const router = useRouter();
  const { data, isLoading, isError } = usePlantHierarchy();
  const hierarchy = data ? addParentIds(data) : [];
  const [selectedNodeKey, setSelectedNodeKey] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const filteredData = useFilterTree<PlantHierarchyResponse>(hierarchy, search);
  const [dialog, setDialog] = useState<DialogType>({
    type: null,
    mode: null,
    node: null,
  });

  const handleAction = (action: string, node: PlantHierarchyResponse) => {
    const type = action === "create" ? PLANT_TREE_CONFIG[node.type].childType : node.type;
    if (!type) return;
    setDialog({ type, mode: action, node });
  };

  if (isLoading) return <Skeleton className="h-full" />;

  if (isError) return <FeedbackState variant="error" />;

  if (!data?.length) return <FeedbackState variant="empty" />;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <TreeSearch onSearch={setSearch} />

      <div className="flex-1 space-y-1 overflow-y-auto scrollbar-none">
        {filteredData.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">No matching nodes found.</div>
        ) : (
          <TreeView<PlantHierarchyResponse>
            data={filteredData}
            config={PLANT_TREE_CONFIG}
            actions={PLANT_TREE_ACTIONS}
            selectedNodeKey={selectedNodeKey}
            onSelect={(node) => setSelectedNodeKey(`${node.type}-${node.id}`)}
            onNodeClick={(node) => {
              setSelectedNodeKey(`${node.type}-${node.id}`);
              router.push(`/PlantModel/${node.type}?id=${node.id}`);
            }}
            onAction={handleAction}
          />
        )}
      </div>

      <TreeDialogs dialog={dialog} onClose={() => setDialog({ type: null, mode: null, node: null })} />
    </div>
  );
}
