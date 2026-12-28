"use client";

import { Controller, FieldErrors, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { toast } from "sonner";
import { Clock, Globe, IdCardLanyardIcon, KeyRound, Server, ShieldCheck, User } from "lucide-react";
import { showApiError } from "@/common/lib/show-api-error";
import { showFormError } from "@/common/lib/show-form-error";
import FormDialog from "@/common/components/form/form-dialog";
import { TextInput } from "@/common/components/form/text-input";
import { NumberInput } from "@/common/components/form/number-input";
import SearchableSelect from "@/common/components/form/searchable-select";
import { OpcUaServerConfigResponse, OpcUaAuthenticationType, OpcUaSecurityPolicy } from "../types/opcua.types";
import {
  opcUaServerConfigDefaultValues,
  opcUaServerConfigSchema,
  OpcUaServerConfigSchema,
  OpcUaServerConfigSchemaLimit,
} from "../schema/opcua-schema";
import { useGetOpcUaServerConfigById, useUpdateOpcUaServerConfig } from "../hooks/use-opcua";

type Props = {
  open: boolean;
  onClose: () => void;
  id: number;
};

export default function UpdateOpcUaServerConfigDialog({ open, onClose, id }: Props) {
  const { data: server, isLoading } = useGetOpcUaServerConfigById(id);
  const { mutateAsync: updateOpcUaServerConfig, isPending: isUpdating } = useUpdateOpcUaServerConfig();
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { isSubmitting, isDirty },
  } = useForm<OpcUaServerConfigSchema>({
    resolver: zodResolver(opcUaServerConfigSchema),
    defaultValues: opcUaServerConfigDefaultValues,
  });

  const authenticationType = watch("authenticationType");
  const loading = isUpdating || isSubmitting || isLoading;

  useEffect(() => {
    if (!open || !server) return;

    reset({
      name: server.name,
      endpointUrl: server.endpointUrl,
      authenticationType: server.authenticationType,
      username: server.username ?? "",
      password: "",
      securityPolicy: server.securityPolicy,
      scanRate: server.scanRate ?? 1000,
    });
  }, [open, server, reset]);

  const handleClose = () => {
    reset(opcUaServerConfigDefaultValues);
    onClose();
  };

  const onSubmit = async (formData: OpcUaServerConfigSchema) => {
    if (!server) return;

    try {
      const payload = {
        ...formData,
        username: formData.authenticationType === OpcUaAuthenticationType.USERNAME_PASSWORD ? formData.username : null,

        // Only send a password if the user entered a new one.
        password: formData.authenticationType === OpcUaAuthenticationType.USERNAME_PASSWORD && formData.password ? formData.password : undefined,
      };

      const res = await updateOpcUaServerConfig({
        id: server.id,
        data: payload,
      });

      toast.success(res.message ?? "OPC UA Server configuration updated successfully.");

      handleClose();
    } catch (error) {
      showApiError(error);
    }
  };

  const onInvalid = (errors: FieldErrors<OpcUaServerConfigSchema>) => {
    toast.error(showFormError(errors));
  };

  return (
    <FormDialog
      open={open}
      loading={loading}
      onClose={handleClose}
      title="Update OPC UA Server"
      description="Update your OPC UA server connection configuration."
      submitDisabled={!isDirty || !server}
      submitLabel="Update"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      icon={Server}
    >
      <div className="space-y-3">
        {/* Server Name */}
        <TextInput
          label="Server Name"
          icon={Server}
          placeholder="Enter server name"
          counter
          maxCharacters={OpcUaServerConfigSchemaLimit.name.max}
          maxLength={OpcUaServerConfigSchemaLimit.name.max}
          disabled={loading}
          value={watch("name")}
          {...register("name")}
        />

        {/* Endpoint URL */}
        <TextInput
          label="Endpoint URL"
          icon={Globe}
          placeholder="opc.tcp://192.168.1.10:4840"
          counter
          maxCharacters={OpcUaServerConfigSchemaLimit.endpointUrl.max}
          maxLength={OpcUaServerConfigSchemaLimit.endpointUrl.max}
          disabled={loading}
          value={watch("endpointUrl")}
          {...register("endpointUrl")}
        />

        {/* Authentication Type */}
        <Controller
          control={control}
          name="authenticationType"
          render={({ field }) => (
            <SearchableSelect
              value={field.value}
              icon={User}
              label="Authentication Type"
              onChange={field.onChange}
              options={Object.values(OpcUaAuthenticationType).map((value) => ({
                label: value.replaceAll("_", " "),
                value,
              }))}
              placeholder="Select Authentication Type"
              searchPlaceholder="Search Authentication..."
              disabled={loading}
            />
          )}
        />

        {/* Conditional Username and Password */}
        {authenticationType === OpcUaAuthenticationType.USERNAME_PASSWORD && (
          <>
            <TextInput
              label="Username"
              icon={IdCardLanyardIcon}
              placeholder="Enter username"
              counter
              maxCharacters={OpcUaServerConfigSchemaLimit.username.max}
              maxLength={OpcUaServerConfigSchemaLimit.username.max}
              disabled={loading}
              value={watch("username")}
              {...register("username")}
            />

            <TextInput
              label="New Password"
              icon={KeyRound}
              type="password"
              placeholder="Enter Password"
              counter
              maxCharacters={OpcUaServerConfigSchemaLimit.password.max}
              maxLength={OpcUaServerConfigSchemaLimit.password.max}
              disabled={loading}
              value={watch("password")}
              {...register("password")}
            />
          </>
        )}

        {/* Security Policy */}
        <Controller
          control={control}
          name="securityPolicy"
          render={({ field }) => (
            <SearchableSelect
              value={field.value}
              icon={ShieldCheck}
              label="Security Policy"
              onChange={field.onChange}
              options={Object.values(OpcUaSecurityPolicy).map((value) => ({
                label: value.replaceAll("_", " "),
                value,
              }))}
              placeholder="Select Security Policy"
              searchPlaceholder="Search Security Policy..."
              disabled={loading}
            />
          )}
        />

        {/* Scan Rate */}
        <NumberInput
          label="Scan Rate"
          icon={Clock}
          placeholder="1000"
          min={1}
          step={1}
          suffix="ms"
          disabled={loading}
          value={watch("scanRate")}
          {...register("scanRate", { valueAsNumber: true })}
        />
      </div>
    </FormDialog>
  );
}
