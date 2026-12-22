import { z } from "zod";

export function validateTableRow<TSchema extends z.ZodType>(
    schema: TSchema,
    row: unknown
) {
    const result = schema.safeParse(row);

    if (result.success) {
        return {
            success: true,
            errors: {} as Record<string, string>,
        };
    }

    const errors: Record<string, string> = {};

    result.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? "");

        if (!errors[key]) {
            errors[key] = issue.message;
        }
    });

    return {
        success: false,
        errors,
    };
}