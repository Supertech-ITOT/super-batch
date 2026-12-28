import { EquipmentHierarchyResponse } from "../../types/equipment-hierarchy-types";
import { TreeAction } from "../tree/types";

export const EQUIPMENT_TREE_ACTIONS = [
  {
    label: "Add Control Module",
    value: "addControlModule",
    show: (node) => node.type === "equipment",
  },
  {
    label: "Add Tag",
    value: "addTag",
    show: (node) => node.type === "controlModule",
  },
  {
    label: "Delete",
    value: "delete",
    variant: "destructive",
  },
] satisfies TreeAction<EquipmentHierarchyResponse>[];
