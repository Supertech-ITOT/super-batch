import { z } from "zod";
import { DeadbandType, LoggingMode, TagDataType } from "../types/tag.types";

export const TagSchemaLimit = {
  description: { min: 3, max: 255 },
  tagName: { min: 1, max: 255 },
  nodeId: { min: 1, max: 500 },
  engineeringUnit: { max: 100 },
  stateText: { max: 255 },
} as const;

export const tagHistorizationSchema = z.object({
  loggingMode: z.enum(LoggingMode, { error: "Logging mode is required" }),
  loggingInterval: z
    .number({ error: "Logging interval is required" })
    .int("Logging interval must be a whole number")
    .positive("Logging interval must be greater than 0"),
  deadbandValue: z
    .number({ error: "Deadband value is required" })
    .min(0, "Deadband value must be 0 or greater"),
  deadbandType: z.enum(DeadbandType, { error: "Deadband type is required" }),
  trueStateText: z
    .string()
    .trim()
    .max(TagSchemaLimit.stateText.max, `True state text cannot exceed ${TagSchemaLimit.stateText.max} characters`)
    .nullable()
    .optional(),
  falseStateText: z
    .string()
    .trim()
    .max(TagSchemaLimit.stateText.max, `False state text cannot exceed ${TagSchemaLimit.stateText.max} characters`)
    .nullable()
    .optional(),
});

export const tagSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(TagSchemaLimit.description.min, `Tag description must be at least ${TagSchemaLimit.description.min} characters`)
      .max(TagSchemaLimit.description.max, `Tag description cannot exceed ${TagSchemaLimit.description.max} characters`),

    tagName: z
      .string()
      .trim()
      .min(TagSchemaLimit.tagName.min, `Tag identifier  must be at least ${TagSchemaLimit.tagName.min} characters`)
      .max(TagSchemaLimit.tagName.max, `Tag identifier cannot exceed ${TagSchemaLimit.tagName.max} characters`),

    dataType: z.enum(TagDataType, { error: "Tag data type is required" }),

    controlModuleId: z.number().int().positive("Control module is required"),

    opcUaServerConfigId: z.number().int().positive("OPC UA server configuration is required"),

    nodeId: z
      .string()
      .trim()
      .min(TagSchemaLimit.nodeId.min, "OPC UA Node ID is required")
      .max(TagSchemaLimit.nodeId.max, `Node ID cannot exceed ${TagSchemaLimit.nodeId.max} characters`),

    engineeringUnit: z
      .string()
      .trim()
      .max(TagSchemaLimit.engineeringUnit.max, `Engineering unit cannot exceed ${TagSchemaLimit.engineeringUnit.max} characters`)
      .nullable()
      .optional(),

    isHistorized: z.boolean(),
    loggingMode: z.enum(LoggingMode).nullable().optional(),
    loggingInterval: z.number().int().positive().nullable().optional(),
    deadbandValue: z.number().min(0).nullable().optional(),
    deadbandType: z.enum(DeadbandType).nullable().optional(),
    trueStateText: z.string().trim().max(TagSchemaLimit.stateText.max).nullable().optional(),
    falseStateText: z.string().trim().max(TagSchemaLimit.stateText.max).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isHistorized) return;
    const result = tagHistorizationSchema.safeParse(data);
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({
          code: "custom",
          path: issue.path,
          message: issue.message,
        });
      }
    }
  });

export type TagSchema = z.infer<typeof tagSchema>;

export const tagDefaultValues: TagSchema = {
  description: "",
  tagName: "",
  dataType: TagDataType.STRING,
  controlModuleId: 0,
  opcUaServerConfigId: 0,
  nodeId: "",
  engineeringUnit: "",
  isHistorized: false,
  loggingMode: null,
  loggingInterval: null,
  deadbandValue: null,
  deadbandType: null,
  trueStateText: null,
  falseStateText: null,
};
