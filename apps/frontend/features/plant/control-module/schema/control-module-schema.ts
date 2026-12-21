import { z } from "zod";
import { ControlModuleType } from "../types/control-module.types";

export const ControlModuleSchemaLimit = {
  name: { min: 3, max: 255 },
  description: { min: 2, max: 500 },
} as const;

export const controlModuleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(ControlModuleSchemaLimit.name.min, `Control module name must be at least ${ControlModuleSchemaLimit.name.min} characters`)
    .max(ControlModuleSchemaLimit.name.max, `Control module name cannot exceed ${ControlModuleSchemaLimit.name.max} characters`),

  description: z
    .string()
    .trim()
    .min(ControlModuleSchemaLimit.description.min, `Description must be at least ${ControlModuleSchemaLimit.description.min} characters`)
    .max(ControlModuleSchemaLimit.description.max, `Description cannot exceed ${ControlModuleSchemaLimit.description.max} characters`),

  controlModuleType: z.enum(ControlModuleType, { error: "Control module type is required" }),
  equipmentId: z.number().int().positive("Equipment is required"),
});

export type ControlModuleSchema = z.infer<typeof controlModuleSchema>;

export const controlModuleDefaultValues: ControlModuleSchema = {
  name: "",
  description: "",
  controlModuleType: ControlModuleType.OTHER,
  equipmentId: 0,
};
