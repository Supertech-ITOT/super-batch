
import { z } from "zod";
import {
  CheckParameterType,
  type CheckParameterResponse,
} from "@/features/plant/check-parameter/types/checkParameter.types";

export const batchCheckResultSchema = z.object({
  checkParameterId: z.number().positive(),
  value: z.string().trim().min(1, "Value is required"),
  isPassed: z.boolean().nullable(),
});

const batchCheckBaseSchema = z.object({
  results: z
    .array(batchCheckResultSchema)
    .min(1, "At least one check result is required"),
});

// Infer the type from an actual Zod schema, not the factory function.
export type BatchCheckFormValues = z.infer<typeof batchCheckBaseSchema>;

export const batchCheckSchema = (parameters: CheckParameterResponse[]) =>
  batchCheckBaseSchema.superRefine((data, ctx) => {
    data.results.forEach((result, index) => {
      const parameter = parameters.find(
        (item) => item.id === result.checkParameterId,
      );

      if (
        parameter?.type === CheckParameterType.QUANTITATIVE &&
        !parameter.isMinMax &&
        result.isPassed === null
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["results", index, "isPassed"],
          message: "Please select Pass or Fail",
        });
      }
    });
  });

export const batchCheckDefaultValues: BatchCheckFormValues = {
  results: [],
};
