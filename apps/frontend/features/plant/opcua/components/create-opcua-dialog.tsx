import { Controller, FieldErrors, useForm } from "react-hook-form";
import { useCreateOpcUaServerConfig } from "../hooks/use-opcua";
import {
  opcUaServerConfigDefaultValues,
  opcUaServerConfigSchema,
  OpcUaServerConfigSchema,
  OpcUaServerConfigSchemaLimit,
} from "../schema/opcua-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { OpcUaAuthenticationType, OpcUaSecurityPolicy } from "../types/opcua.types";
import { toast } from "sonner";
import { showApiError } from "@/common/lib/show-api-error";
import { showFormError } from "@/common/lib/show-form-error";
import FormDialog from "@/common/components/form/form-dialog";
import { Clock, Globe, IdCardLanyardIcon, KeyRound, Server, ShieldCheck, User } from "lucide-react";
import { TextInput } from "@/common/components/form/text-input";
import { NumberInput } from "@/common/components/form/number-input";
import SearchableSelect from "@/common/components/form/searchable-select";
import { Button } from "@/common/components/ui/button";
import { useTestOpcUaConnection } from "@/features/acquisition/hooks/use-opcua-test-connection";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function CreateOpcUaServerConfigDialog({ open, onClose }: Props) {
  const { mutateAsync: createOpcUaServerConfig, isPending: isCreating } = useCreateOpcUaServerConfig();
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    getValues,
    formState: { isSubmitting, isDirty },
  } = useForm<OpcUaServerConfigSchema>({
    resolver: zodResolver(opcUaServerConfigSchema),
    defaultValues: opcUaServerConfigDefaultValues,
  });

  const { mutate: testConnection, isPending: isTestConnection } = useTestOpcUaConnection();
  const authenticationType = watch("authenticationType");
  const loading = isCreating || isSubmitting;
  const handleClose = () => {
    reset(opcUaServerConfigDefaultValues);
    onClose();
  };

  const handleTestConnection = () => {
    const payload = getValues();
    testConnection(payload, {
      onSuccess: (response) => {
        if (response.data.connected) {
          toast.success("OPC UA connection successful");
        } else {
          toast.error(response.data.message || "Connection failed");
        }
      },
      onError: () => {
        toast.error("Unable to connect to OPC UA server");
      },
    });
  };

  const onSubmit = async (formData: OpcUaServerConfigSchema) => {
    try {
      const payload = {
        ...formData,
        username: formData.authenticationType === OpcUaAuthenticationType.USERNAME_PASSWORD ? formData.username : null,
        password: formData.authenticationType === OpcUaAuthenticationType.USERNAME_PASSWORD ? formData.password : null,
      };

      const res = await createOpcUaServerConfig(payload);
      toast.success(res.message ?? "OPC UA Server configuration created successfully.");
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
      title="Create OPC UA Server"
      description="Configure a new OPC UA server connection."
      submitDisabled={!isDirty}
      submitLabel="Create"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      icon={Server}
      footerActions={
        <Button type="button" variant="outline" disabled={loading || isTestConnection} onClick={handleTestConnection} className="shrink-0">
          {isTestConnection ? "Testing" : "Test Connection"}
        </Button>
      }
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
                value: value,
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
              label="Password"
              icon={KeyRound}
              type="password"
              placeholder="Enter password"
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
                value: value,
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
