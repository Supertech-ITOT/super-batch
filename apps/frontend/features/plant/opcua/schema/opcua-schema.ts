import { z } from "zod";
import { OpcUaAuthenticationType, OpcUaSecurityPolicy } from "../types/opcua.types";

export const OpcUaServerConfigSchemaLimit = {
  name: { min: 3, max: 100 },
  endpointUrl: { max: 500 },
  username: { max: 100 },
  password: { max: 500 },
} as const;

export const opcUaServerConfigSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(OpcUaServerConfigSchemaLimit.name.min, `Name must be at least ${OpcUaServerConfigSchemaLimit.name.min} characters`)
      .max(OpcUaServerConfigSchemaLimit.name.max, `Name cannot exceed ${OpcUaServerConfigSchemaLimit.name.max} characters`),

    endpointUrl: z
      .string()
      .trim()
      .min(1, "Endpoint URL is required")
      .max(OpcUaServerConfigSchemaLimit.endpointUrl.max, `Endpoint URL cannot exceed ${OpcUaServerConfigSchemaLimit.endpointUrl.max} characters`)
      .pipe(z.url({ error: "Enter a valid endpoint URL" })),

    authenticationType: z.enum(OpcUaAuthenticationType, {
      error: "Authentication type is required",
    }),

    username: z
      .string()
      .trim()
      .max(OpcUaServerConfigSchemaLimit.username.max, `Username cannot exceed ${OpcUaServerConfigSchemaLimit.username.max} characters`),

    password: z
      .string()
      .trim()
      .max(OpcUaServerConfigSchemaLimit.password.max, `Password cannot exceed ${OpcUaServerConfigSchemaLimit.password.max} characters`),

    securityPolicy: z.enum(OpcUaSecurityPolicy, {
      error: "Security policy is required",
    }),

    scanRate: z
      .number({ error: "Scan rate is required" })
      .int("Scan rate must be a whole number")
      .positive("Scan rate must be greater than 0"),
  })
  .superRefine((data, ctx) => {
    if (data.authenticationType === OpcUaAuthenticationType.USERNAME_PASSWORD) {
      if (!data.username) {
        ctx.addIssue({
          code: "custom",
          path: ["username"],
          message: "Username is required",
        });
      }

      if (!data.password) {
        ctx.addIssue({
          code: "custom",
          path: ["password"],
          message: "Password is required",
        });
      }
    }
  });

export type OpcUaServerConfigSchema = z.infer<typeof opcUaServerConfigSchema>;

export const opcUaServerConfigDefaultValues: OpcUaServerConfigSchema = {
  name: "",
  endpointUrl: "",
  authenticationType: OpcUaAuthenticationType.ANONYMOUS,
  username: "",
  password: "",
  securityPolicy: OpcUaSecurityPolicy.NONE,
  scanRate: 1000,
};
