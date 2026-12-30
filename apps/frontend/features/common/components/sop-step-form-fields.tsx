"use client";

import { Control, Controller } from "react-hook-form";
import { ArrowRightLeft, Cpu, Feather, Hash, Play } from "lucide-react";
import DurationInput from "@/common/components/form/duration-input";
import SearchableSelect, { SearchableSelectOption } from "@/common/components/form/searchable-select";
import TextareaAutocomplete from "@/common/components/form/textarea-autocomplete";
import ValuePicker, { PickerOption } from "@/common/components/form/value-picker";
import { TextInput } from "@/common/components/form/text-input";

export interface SopStepFormValues {
  stdTime: string;
  message: string;
  transitionId: number;
  actionId: number;
  fromEquipmentId?: number | null;
  toEquipmentId?: number | null;
  materials?: { materialId: number; stdQty: number }[];
  parameters?: { parameterId: number; stdValue: number }[];
}

interface SopStepFormFieldsProps<T extends SopStepFormValues> {
  control: Control<T>;
  stepNo?: number;
  loading: boolean;
  messageMaxLength: number;
  autoMaterialStep: boolean;
  manualMaterialStep: boolean;
  transferStep: boolean;
  messageOptions: { id: number; label: string }[];
  transitionOptions: SearchableSelectOption<number>[];
  actionOptions: SearchableSelectOption<number>[];
  equipmentOptions: SearchableSelectOption<number>[];
  materialOptions: PickerOption[];
  parameterOptions: PickerOption[];
}

export function SopStepFormFields<T extends SopStepFormValues>({
  control,
  stepNo,
  loading,
  messageMaxLength,
  autoMaterialStep,
  manualMaterialStep,
  transferStep,
  messageOptions,
  transitionOptions,
  actionOptions,
  equipmentOptions,
  materialOptions,
  parameterOptions,
}: SopStepFormFieldsProps<T>) {
  // Cast Control to the shared field shape so both RecipeSOP and ControlRecipeSOP reuse this component cleanly.
  const typedControl = control as unknown as Control<SopStepFormValues>;

  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <TextInput label="Step No" icon={Hash} disabled readOnly value={stepNo ?? 0} />
        <Controller
          control={typedControl}
          name="stdTime"
          render={({ field }) => (
            <DurationInput value={field.value} label="Standard Time" onChange={field.onChange} disabled={loading} />
          )}
        />
      </div>

      <Controller
        control={typedControl}
        name="message"
        render={({ field }) => (
          <TextareaAutocomplete
            value={field.value}
            label="Message"
            icon={Feather}
            onChange={field.onChange}
            options={messageOptions}
            counter
            maxCharacters={messageMaxLength}
            placeholder="Brief Message Overview"
            disabled={loading}
            maxLength={messageMaxLength}
            className="w-full min-w-0 max-w-full min-h-28 resize-none wrap-break-word"
          />
        )}
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Controller
          control={typedControl}
          name="transitionId"
          render={({ field }) => (
            <SearchableSelect
              label="Transition"
              value={field.value ?? undefined}
              icon={ArrowRightLeft}
              onChange={field.onChange}
              options={transitionOptions}
              placeholder="Select Transition"
              searchPlaceholder="Search Transitions..."
              disabled={loading}
            />
          )}
        />
        <Controller
          control={typedControl}
          name="actionId"
          render={({ field }) => (
            <SearchableSelect
              label="Action"
              value={field.value ?? undefined}
              icon={Play}
              onChange={field.onChange}
              options={actionOptions}
              placeholder="Select Action"
              searchPlaceholder="Search Actions..."
              disabled={loading}
            />
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Controller
          control={typedControl}
          name="fromEquipmentId"
          render={({ field }) => (
            <SearchableSelect
              label="From Equipment"
              value={field.value ?? undefined}
              icon={Cpu}
              onChange={field.onChange}
              options={equipmentOptions}
              placeholder="Select Source"
              searchPlaceholder="Search Equipments..."
              disabled={loading || !autoMaterialStep}
            />
          )}
        />
        <Controller
          control={typedControl}
          name="toEquipmentId"
          render={({ field }) => (
            <SearchableSelect
              label="To Equipment"
              value={field.value ?? undefined}
              icon={Cpu}
              onChange={field.onChange}
              options={equipmentOptions}
              placeholder="Select Destination"
              searchPlaceholder="Search Equipments..."
              disabled={loading || !transferStep}
            />
          )}
        />
      </div>

      <Controller
        control={typedControl}
        name="materials"
        render={({ field }) => (
          <ValuePicker
            label="Materials"
            placeholder="Search Materials..."
            valueLabel="Std Qty"
            options={materialOptions}
            value={(field.value ?? []).map((m) => ({
              id: m.materialId,
              value: m.stdQty,
            }))}
            onChange={(items) => field.onChange(items.map((i) => ({ materialId: i.id, stdQty: i.value })))}
            disabled={!(autoMaterialStep || manualMaterialStep)}
            limit={autoMaterialStep ? 1 : undefined}
          />
        )}
      />

      <Controller
        control={typedControl}
        name="parameters"
        render={({ field }) => (
          <ValuePicker
            label="Parameters"
            placeholder="Search Parameter..."
            valueLabel="Std Value"
            options={parameterOptions}
            value={(field.value ?? []).map((p) => ({
              id: p.parameterId,
              value: p.stdValue,
            }))}
            onChange={(items) =>
              field.onChange(
                items.map((i) => ({
                  parameterId: i.id,
                  stdValue: i.value,
                })),
              )
            }
            isAdd={false}
            disabled={loading}
          />
        )}
      />
    </>
  );
}
