import FormDialog from "@/common/components/form/form-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpenText, Feather, Save } from "lucide-react";
import { FieldErrors, useForm } from "react-hook-form";
import { recipeDefaultValues, RecipeSchemaLimit, saveAsRecipeSchema, SaveAsRecipeSchema } from "../schemas/recipe-schema";
import { showFormError } from "@/common/lib/show-form-error";
import { toast } from "sonner";
import { TextAreaInput } from "@/common/components/form/text-area-input";
import { TextInput } from "@/common/components/form/text-input";
import { useGetRecipeById, useSaveAsRecipe } from "../hooks/use-recipe";
import { showApiError } from "@/common/lib/show-api-error";
import { useEffect } from "react";

type Props = { open: boolean; onClose: () => void; recipeId: number };

export default function SaveAsRecipeDialog({ open, onClose, recipeId }: Props) {
  const { mutateAsync: save, isPending } = useSaveAsRecipe();
  const { data: recipe, isLoading, isFetching } = useGetRecipeById(recipeId);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting, isDirty },
  } = useForm<SaveAsRecipeSchema>({
    resolver: zodResolver(saveAsRecipeSchema),
    defaultValues: recipeDefaultValues,
  });

  const loading = isPending || isSubmitting || isLoading || isFetching;

  useEffect(() => {
    if (!open || isFetching || !recipe) return;

    reset(recipeDefaultValues);

    setValue("name", `${recipe.name} (Copy)`, {
      shouldDirty: true,
    });

    setValue("description", recipe.description ?? "", {
      shouldDirty: true,
    });
  }, [open, recipe, isFetching, reset, setValue]);

  const onSubmit = async (formData: SaveAsRecipeSchema) => {
    try {
      const res = await save({ id: recipeId, data: formData });
      toast.success(res.message ?? "Recipe saved successfully.");
      handleClose();
    } catch (error) {
      showApiError(error);
    }
  };

  const handleClose = () => {
    reset(recipeDefaultValues);
    onClose();
  };

  const onInvalid = (errors: FieldErrors<SaveAsRecipeSchema>) => {
    toast.error(showFormError(errors));
  };

  return (
    <FormDialog
      open={open}
      loading={loading}
      onClose={handleClose}
      title="Save Recipe"
      description="Save as a new recipe."
      submitDisabled={!isDirty}
      submitLabel="Save"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      icon={Save}
    >
      <div className="space-y-2">
        <TextInput
          label="Name"
          icon={BookOpenText}
          counter
          maxCharacters={RecipeSchemaLimit.name.max}
          placeholder="Recipe Name"
          maxLength={RecipeSchemaLimit.name.max}
          disabled={loading}
          value={watch("name")}
          {...register("name")}
        />
        <TextAreaInput
          label="Description"
          icon={Feather}
          counter
          maxCharacters={RecipeSchemaLimit.description.max}
          placeholder="Brief Recipe Overview"
          maxLength={RecipeSchemaLimit.description.max}
          disabled={loading}
          value={watch("description")}
          {...register("description")}
        />
      </div>
    </FormDialog>
  );
}
