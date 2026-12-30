"use client";
import { Controller, FieldErrors, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, ShieldCheck, User, Users } from "lucide-react";
import { toast } from "sonner";
import { showApiError } from "@/common/lib/show-api-error";
import { UpdateUserSchema, UserSchemaLimit, updateUserSchema, userDefaultValues } from "@/features/manager/user/schemas/user-schema";
import { useGetUsersById, useUpdateUser } from "@/features/manager/user/hooks/use-user";
import { useEffect } from "react";
import { useGetRoles } from "@/features/manager/role/hooks/use-role";
import SearchableSelect from "@/common/components/form/searchable-select";
import { TextInput } from "@/common/components/form/text-input";
import FormDialog from "@/common/components/form/form-dialog";
import { showFormError } from "@/common/lib/show-form-error";
type Props = { open: boolean; onClose: () => void; userId: number };
export default function UpdateUserDialog({ open, onClose, userId }: Props) {
  const { mutateAsync: updateUser, isPending: isCreating } = useUpdateUser();
  const { data: user, isLoading: userIsLoading, isFetching: userIsFetching, isError: userIsError } = useGetUsersById(userId);
  const { data: roles, isLoading: rolesIsLoading, isError: rolesIsError } = useGetRoles();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { isSubmitting, isDirty },
  } = useForm<UpdateUserSchema>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: userDefaultValues,
  });
  const isDataLoading = rolesIsLoading || userIsLoading || userIsFetching;
  const loading = isDataLoading || isCreating || isSubmitting;
  useEffect(() => {
    if (!open || !user || userIsFetching) return;
    reset({ email: user.email, name: user.name, roleId: user.roleId });
  }, [open, user, userIsFetching, reset]);
  const onSubmit = async (formData: UpdateUserSchema) => {
    try {
      const res = await updateUser({ id: userId, data: formData });
      toast.success(res.message ?? "User updated successfully.");
      handleClose();
    } catch (error) {
      showApiError(error);
    }
  };
  const handleClose = () => {
    reset(userDefaultValues);
    onClose();
  };
  const onInvalid = (errors: FieldErrors<UpdateUserSchema>) => {
    toast.error(showFormError(errors));
  };

  return (
    <FormDialog
      open={open}
      loading={loading}
      onClose={handleClose}
      title="Update User"
      description="Update a existing user accounts."
      submitDisabled={!isDirty || userIsError || rolesIsError}
      submitLabel="Update"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      icon={Users}
    >
      {userIsError || rolesIsError ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          Failed to load user details. Please close and try again.
        </p>
      ) : (
      <div className="space-y-2">
        <TextInput
          label="Name"
          icon={User}
          counter
          maxCharacters={UserSchemaLimit.name.max}
          placeholder="Jhon Joe"
          maxLength={UserSchemaLimit.name.max}
          disabled={loading}
          value={watch("name")}
          {...register("name")}
        />
        <TextInput
          label="Email"
          icon={Mail}
          counter
          maxCharacters={UserSchemaLimit.email.max}
          placeholder="abc@gmail.com"
          maxLength={UserSchemaLimit.email.max}
          disabled={loading}
          value={watch("email")}
          {...register("email")}
        />
        <Controller
          control={control}
          name="roleId"
          render={({ field }) => (
            <SearchableSelect
              value={field.value}
              icon={ShieldCheck}
              label="Role"
              onChange={field.onChange}
              options={
                roles?.map((a) => ({
                  value: a.id,
                  label: a.name,
                })) ?? []
              }
              placeholder="Select Role"
              searchPlaceholder="Search Roles..."
              disabled={loading}
            />
          )}
        />
      </div>
      )}
    </FormDialog>
  );
}
