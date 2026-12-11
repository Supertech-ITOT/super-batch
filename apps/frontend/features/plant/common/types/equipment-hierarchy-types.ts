export type EquipmentNodeType = "equipment" | "controlModule" | "tag";

export interface EquipmentHierarchyResponse {
  id: number;
  name: string;
  type: EquipmentNodeType;
  children: EquipmentHierarchyResponse[];
}

export const addParentIds = (
  nodes: EquipmentHierarchyResponse[],
  parents?: { equipmentId?: number; controlModuleId?: number; tagId?: number },
): EquipmentHierarchyResponse[] => {
  return nodes.map((node) => {
    const enrichedNode: EquipmentHierarchyResponse = { ...node, ...parents };
    let nextParents = parents;
    switch (node.type) {
      case "equipment":
        nextParents = { equipmentId: node.id };
        break;
      case "controlModule":
        nextParents = { ...parents, controlModuleId: node.id };
        break;
      case "tag":
        nextParents = { ...parents, tagId: node.id };
        break;
    }
    return { ...enrichedNode, children: node.children ? addParentIds(node.children, nextParents) : [] };
  });
};
