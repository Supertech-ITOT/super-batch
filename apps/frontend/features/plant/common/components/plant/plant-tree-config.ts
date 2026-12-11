import { Factory, Building, Boxes, Cpu } from "lucide-react";
import { TreeNodeConfig } from "../tree/types";
import { PlantNodeType } from "../../types/plant-hierarchy.types";

export const PLANT_TREE_CONFIG = {
  plant: {
    icon: Factory,
    addLabel: "Add Area",
    childType: "area",
  },
  area: {
    icon: Building,
    addLabel: "Add Unit",
    childType: "unit",
  },
  unit: {
    icon: Boxes,
    addLabel: "Add Equipment",
    childType: "equipment",
  },
  equipment: {
    icon: Cpu,
    addLabel: null,
    childType: null,
  },
} as const satisfies Record<PlantNodeType, TreeNodeConfig & { childType: PlantNodeType | null }>;
