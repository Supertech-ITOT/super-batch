"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/common/components/ui/button";
import FormDialog from "@/common/components/form/form-dialog";
import { TextInput } from "@/common/components/form/text-input";
import { NumberInput } from "@/common/components/form/number-input";
import SearchableSelect from "@/common/components/form/searchable-select";
import { showFormError } from "@/common/lib/show-form-error";

export interface DataTableDialogField {
  name: string;
  label: string;
  type: "text" | "number" | "select";
  placeholder?: string;
  required?: boolean;
  suffix?: string;
  min?: number;
  step?: number;
  options?: { label: string; value: string | number }[];
}

export interface DataTableCheckboxDialogConfig {
  columnId: string;
  title: string;
  description?: string;
  fields: DataTableDialogField[];
  validationSchema?: z.ZodType;
  submitLabel?: string;
}

interface DataTableConfigDialogProps {
  open: boolean;
  config: DataTableCheckboxDialogConfig;
  initialValues: Record<string, unknown>;
  onConfirm: (values: Record<string, unknown>) => void;
  onCancel: () => void;
}

function buildInitialDraft(
  fields: DataTableDialogField[],
  initialValues: Record<string, unknown>,
): Record<string, string | number | undefined> {
  const draft: Record<string, string | number | undefined> = {};
  for (const field of fields) {
    const raw = initialValues[field.name];
    if (field.type === "number") {
      draft[field.name] = raw === null || raw === undefined || raw === "" ? "" : Number(raw);
    } else if (field.type === "select") {
      draft[field.name] = raw === null || raw === undefined || raw === "" ? undefined : (raw as string | number);
    } else {
      draft[field.name] = raw === null || raw === undefined ? "" : String(raw);
    }
  }
  return draft;
}

export default function DataTableConfigDialog({
  open,
  config,
  initialValues,
  onConfirm,
  onCancel,
}: DataTableConfigDialogProps) {
  const [draft, setDraft] = useState<Record<string, string | number | undefined>>(() =>
    buildInitialDraft(config.fields, initialValues),
  );

  useEffect(() => {
    if (open) {
      setDraft(buildInitialDraft(config.fields, initialValues));
    }
  }, [open, config.fields, initialValues]);

  const setFieldValue = (name: string, value: string | number | undefined) => {
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const onInvalid = (errors: Record<string, { message?: string }>) => {
    toast.error(showFormError(errors));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedValues: Record<string, unknown> = {};
    for (const field of config.fields) {
      const value = draft[field.name];
      if (field.type === "number") {
        parsedValues[field.name] = value === "" || value === undefined ? undefined : Number(value);
      } else if (field.type === "select") {
        parsedValues[field.name] = value === "" ? undefined : value;
      } else {
        parsedValues[field.name] = typeof value === "string" ? value.trim() : "";
      }
    }

    if (config.validationSchema) {
      const result = config.validationSchema.safeParse(parsedValues);
      if (!result.success) {
        const nextErrors: Record<string, { message: string }> = {};
        for (const issue of result.error.issues) {
          const fieldName = String(issue.path[0] ?? "");
          if (fieldName && !nextErrors[fieldName]) {
            nextErrors[fieldName] = { message: issue.message };
          }
        }
        onInvalid(nextErrors);
        return;
      }
      onConfirm(result.data as Record<string, unknown>);
      return;
    }

    const nextErrors: Record<string, { message: string }> = {};
    for (const field of config.fields) {
      if (!field.required) continue;
      const val = parsedValues[field.name];
      if (val === undefined || val === null || val === "" || (typeof val === "number" && Number.isNaN(val))) {
        nextErrors[field.name] = { message: `${field.label} is required` };
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      onInvalid(nextErrors);
      return;
    }

    onConfirm(parsedValues);
  };

  return (
    <FormDialog
      open={open}
      onClose={onCancel}
      title={config.title}
      description={config.description}
      icon={SlidersHorizontal}
      submitLabel={config.submitLabel ?? "Apply"}
      className="sm:max-w-lg"
      onSubmit={handleSubmit}
      footerActions={
        <Button type="button" variant="outline" onClick={onCancel} className="w-full">
          Cancel
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {config.fields.map((field) => {
          const value = draft[field.name];

          return (
            <div key={field.name}>
              {field.type === "text" && (
                <TextInput
                  id={`dt-cfg-${field.name}`}
                  label={field.label}
                  placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`}
                  value={typeof value === "string" ? value : ""}
                  onChange={(e) => setFieldValue(field.name, e.target.value)}
                />
              )}

              {field.type === "number" && (
                <NumberInput
                  id={`dt-cfg-${field.name}`}
                  label={field.label}
                  placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`}
                  min={field.min}
                  step={field.step ?? "any"}
                  suffix={field.suffix}
                  value={value ?? ""}
                  onChange={(e) => setFieldValue(field.name, e.target.value)}
                />
              )}

              {field.type === "select" && (
                <SearchableSelect
                  label={field.label}
                  options={field.options ?? []}
                  value={value}
                  onChange={(selected) => {
                    if (Array.isArray(selected)) return;
                    setFieldValue(field.name, selected);
                  }}
                  placeholder={field.placeholder ?? `Select ${field.label.toLowerCase()}`}
                  searchPlaceholder="Search..."
                />
              )}
            </div>
          );
        })}
      </div>
    </FormDialog>
  );
}
