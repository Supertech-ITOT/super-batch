import { z } from "zod";
import { TagDataType } from "../types/tag.types";

export const TagSchemaLimit = {
  name: { min: 3, max: 255 },
  tagName: { min: 1, max: 255 },
  description: { min: 2, max: 500 },
  nodeId: { min: 1, max: 500 },
} as const;

export const tagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(TagSchemaLimit.name.min, `Tag name must be at least ${TagSchemaLimit.name.min} characters`)
    .max(TagSchemaLimit.name.max, `Tag name cannot exceed ${TagSchemaLimit.name.max} characters`),

  tagName: z
    .string()
    .trim()
    .min(TagSchemaLimit.tagName.min, `Tag identifier  must be at least ${TagSchemaLimit.tagName.min} characters`)
    .max(TagSchemaLimit.tagName.max, `Tag identifier cannot exceed ${TagSchemaLimit.tagName.max} characters`),

  description: z
    .string()
    .trim()
    .min(TagSchemaLimit.description.min, `Description  must be at least ${TagSchemaLimit.description.min} characters`)
    .max(TagSchemaLimit.description.max, `Description cannot exceed ${TagSchemaLimit.description.max} characters`),

  dataType: z.enum(TagDataType, { error: "Tag data type is required" }),

  controlModuleId: z.number().int().positive("Control module is required"),

  opcUaServerConfigId: z.number().int().positive("OPC UA server configuration is required"),

  nodeId: z
    .string()
    .trim()
    .min(TagSchemaLimit.nodeId.min, "OPC UA Node ID is required")
    .max(TagSchemaLimit.nodeId.max, `Node ID cannot exceed ${TagSchemaLimit.nodeId.max} characters`),
});

export type TagSchema = z.infer<typeof tagSchema>;

export const tagDefaultValues: TagSchema = {
  name: "",
  tagName: "",
  description: "",
  dataType: TagDataType.STRING,
  controlModuleId: 0,
  opcUaServerConfigId: 0,
  nodeId: "",
};
