import { PlantHierarchyResponse } from "../../types/plant-hierarchy.types";
import { TreeAction } from "../tree/types";
import { PLANT_TREE_CONFIG } from "./plant-tree-config";

export const PLANT_TREE_ACTIONS = [
  { label: "Create", value: "create", show: (node) => !!PLANT_TREE_CONFIG[node.type].childType },
  { label: "Edit", value: "edit" },
  { label: "Delete", value: "delete", variant: "destructive" },
  {
    label: "Assign Equipment",
    value: "assign",
    show: (node: PlantHierarchyResponse) => node.type === "unit",
  },
  {
    label: "Unassign Equipment",
    value: "unassign",
    show: (node: PlantHierarchyResponse) => node.type === "equipment",
  },
] satisfies TreeAction<PlantHierarchyResponse>[];
