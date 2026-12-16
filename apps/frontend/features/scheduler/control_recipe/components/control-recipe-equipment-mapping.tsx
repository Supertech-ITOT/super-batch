"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRecipeEquipmentMapping } from "../hooks/use-control-recipe";
import { useGetEquipmentsByUnitId } from "@/features/plant/equipment/hooks/use-equipment";
import Mapping, { MappingItem } from "@/common/components/mapping";
import { EquipmentMappingResponse } from "../types/control-recipe.types";

type Props = {
  recipeId: number;
  selectedUnitId: number;
  onChange: (mappings: EquipmentMappingResponse[]) => void;
};

export default function ControlRecipeEquipmentMapping({ recipeId, selectedUnitId, onChange }: Props) {
  const [equipmentMappings, setEquipmentMappings] = useState<EquipmentMappingResponse[]>([]);
  const { data: equipmentOpt, isLoading: isLoadingEquipmentOpt } = useGetEquipmentsByUnitId(selectedUnitId);
  const { data: mapping, isLoading: isLoadingMapping } = useRecipeEquipmentMapping(recipeId, selectedUnitId);

  useEffect(() => {
    if (!mapping) return;

    setEquipmentMappings(mapping);
  }, [mapping]);

  const mappingItems = useMemo<MappingItem[]>(
    () =>
      equipmentMappings.map((item) => ({
        sourceId: item.equipmentId,
        sourceName: item.equipmentName,
        targetId: item.mappedEquipmentId,
        autoMapped: item.autoMapped,
      })),
    [equipmentMappings],
  );

  const equipmentOptions = useMemo(
    () =>
      equipmentOpt?.map((equipment) => ({
        value: equipment.id,
        label: equipment.name,
      })) ?? [],
    [equipmentOpt],
  );

  useEffect(() => {
    onChange(equipmentMappings);
  }, [equipmentMappings, onChange]);

  const handleMappingChange = useCallback((updatedMappings: MappingItem[]) => {
    setEquipmentMappings((prev) =>
      prev.map((item) => {
        const updated = updatedMappings.find((mapping) => mapping.sourceId === item.equipmentId);
        if (!updated || updated.targetId == null) return item;
        return {
          ...item,
          mappedEquipmentId: updated.targetId,
        };
      }),
    );
  }, []);

  return (
    <div className="h-64 overflow-y-auto scrollbar-none">
      <Mapping
        value={mappingItems}
        onChange={handleMappingChange}
        options={equipmentOptions}
        sourceLabel="Current Equipment"
        targetLabel="Update Equipment"
        placeholder="Select Equipment"
        searchPlaceholder="Search Equipment..."
        loading={isLoadingMapping || isLoadingEquipmentOpt}
      />
    </div>
  );
}
