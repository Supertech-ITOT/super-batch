import { Factory, SlidersHorizontal, Tag } from "lucide-react";
import { EquipmentNodeType } from "../../types/equipment-hierarchy-types";
import { TreeNodeConfig } from "../tree/types";

export const EQUIPMENT_TREE_CONFIG = {
  equipment: {
    icon: Factory,
  },
  controlModule: {
    icon: SlidersHorizontal,
  },
  tag: {
    icon: Tag,
  },
} satisfies Record<EquipmentNodeType, TreeNodeConfig>;
