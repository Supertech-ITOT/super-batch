import { z } from "zod";
import { ControlModuleType } from "../types/control-module.types";

export const ControlModuleSchemaLimit = {
  name: { min: 3, max: 255 },
} as const;

export const controlModuleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(ControlModuleSchemaLimit.name.min, `Control module name must be at least ${ControlModuleSchemaLimit.name.min} characters`)
    .max(ControlModuleSchemaLimit.name.max, `Control module name cannot exceed ${ControlModuleSchemaLimit.name.max} characters`),

  controlModuleType: z.enum(ControlModuleType, { error: "Control module type is required" }),
  equipmentId: z.number().int().positive("Equipment is required"),
});

export type ControlModuleSchema = z.infer<typeof controlModuleSchema>;

export const controlModuleDefaultValues: ControlModuleSchema = {
  name: "",
  controlModuleType: ControlModuleType.OTHER,
  equipmentId: 0,
};
