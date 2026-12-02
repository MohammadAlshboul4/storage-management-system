import { ErpApiError } from "@erp/sdk";
import { createErpMutations } from "@erp/sdk/react";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useSystemSettings } from "@/app/SettingsContext";
import { FormField } from "@/ui/patterns";
import { Button, Dialog, Input, useToast } from "@/ui/primitives";
import { createUnitSchema, validateUnitField } from "./unit-schema";

interface CreateUnitDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

function getServerFieldError(
  error: unknown,
  fieldName: "name" | "symbol",
): string | undefined {
  if (!(error instanceof ErpApiError)) {
    return undefined;
  }
  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    if (key.toLowerCase() === fieldName && messages.length > 0) {
      return messages[0];
    }
  }
  return undefined;
}

export function CreateUnitDialog({
  open,
  onOpenChange,
}: CreateUnitDialogProps) {
  const { sdk } = useSystemSettings();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [serverError, setServerError] = useState<ErpApiError | null>(null);

  const mutations = useMemo(
    () => createErpMutations(sdk, queryClient),
    [sdk, queryClient],
  );

  const createUnitMutation = useMutation(mutations.units.create());

  const form = useForm({
    defaultValues: {
      name: "",
      symbol: "",
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const parsed = createUnitSchema.safeParse(value);
      if (!parsed.success) {
        return;
      }

      try {
        const created = await createUnitMutation.mutateAsync({
          input: parsed.data,
        });
        toast.push({
          tone: "success",
          title: "تمت إضافة الوحدة",
          description: `تم حفظ «${created.name}» (${created.symbol}) بنجاح.`,
        });
        form.reset();
        onOpenChange(false);
      } catch (err) {
        if (err instanceof ErpApiError) {
          setServerError(err);
        } else {
          setServerError(
            new ErpApiError({
              status: 500,
              code: null,
              detail: "تعذر حفظ الوحدة. يرجى المحاولة مرة أخرى.",
              fieldErrors: {},
              raw: err,
            }),
          );
        }
      }
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      form.reset();
      setServerError(null);
      createUnitMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title="إضافة وحدة قياس جديدة"
      description="أدخل اسم الوحدة ورمزها المختصر كما يظهر في الفواتير والوصفات."
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
        className="space-y-4"
      >
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-status-danger/30 bg-status-danger-bg p-3 text-sm text-status-danger"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="font-medium">{serverError.detail}</p>
              {serverError.code ? (
                <p className="font-mono text-xs opacity-80" dir="ltr">
                  {serverError.code}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        <form.Field
          name="name"
          validators={{
            onSubmit: ({ value }) => validateUnitField("name", value),
            onBlur: ({ value }) => validateUnitField("name", value),
          }}
        >
          {(field) => {
            const clientError = field.state.meta.errors[0];
            const apiFieldError = getServerFieldError(serverError, "name");
            const errorMessage =
              (typeof clientError === "string" ? clientError : undefined) ??
              apiFieldError;

            return (
              <FormField
                htmlFor="unit-name-input"
                label="اسم الوحدة"
                required
                helperText="مثال: كيلوغرام، أوقية، ربطة"
                error={errorMessage}
              >
                <Input
                  id="unit-name-input"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    if (serverError) setServerError(null);
                    field.handleChange(event.target.value);
                  }}
                  placeholder="أدخل اسم الوحدة"
                  invalid={Boolean(errorMessage)}
                  autoFocus
                />
              </FormField>
            );
          }}
        </form.Field>

        <form.Field
          name="symbol"
          validators={{
            onSubmit: ({ value }) => validateUnitField("symbol", value),
            onBlur: ({ value }) => validateUnitField("symbol", value),
          }}
        >
          {(field) => {
            const clientError = field.state.meta.errors[0];
            const apiFieldError = getServerFieldError(serverError, "symbol");
            const errorMessage =
              (typeof clientError === "string" ? clientError : undefined) ??
              apiFieldError;

            return (
              <FormField
                htmlFor="unit-symbol-input"
                label="رمز الوحدة"
                required
                helperText="مثال: كغ، غ، قطعة"
                error={errorMessage}
              >
                <Input
                  id="unit-symbol-input"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    if (serverError) setServerError(null);
                    field.handleChange(event.target.value);
                  }}
                  placeholder="أدخل الرمز"
                  invalid={Boolean(errorMessage)}
                />
              </FormField>
            );
          }}
        </form.Field>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-default pt-4">
          <Button
            type="button"
            variant="secondary"
            size="touch"
            disabled={createUnitMutation.isPending}
            onClick={() => handleOpenChange(false)}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="touch"
            isLoading={createUnitMutation.isPending}
            loadingLabel="جاري الحفظ..."
          >
            حفظ الوحدة
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
