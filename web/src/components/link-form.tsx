import { zodResolver } from "@hookform/resolvers/zod";
import { Warning } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "./ui/button";
import { Input, inputVariants, labelVariants } from "./ui/input";

const linkFormSchema = z.object({
  originalUrl: z.url().min(1, "Informe a url original"),
  shortUrl: z.string().min(1, "Informe uma url encurtada")
});

export type LinkFormData = z.infer<typeof linkFormSchema>;

type LinkFormProps = {
  onSubmit: (data: LinkFormData) => Promise<void> | void;
};

export function LinkForm({ onSubmit }: LinkFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm<LinkFormData>({
    resolver: zodResolver(linkFormSchema),
    mode: "onChange",
    defaultValues: { originalUrl: "", shortUrl: "" },
  });

  async function handleFormSubmit(data: LinkFormData) {
    await onSubmit(data);
    reset();
  }

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="flex w-full flex-col gap-6 rounded-lg bg-gray-100 p-8 md:w-95"
    >
      <h1 className="text-xl text-gray-600">Novo link</h1>

      <div className="flex flex-col gap-4">
        <Input
          label="LINK ORIGINAL"
          placeholder="www.exemplo.com.br"
          errorMessage={errors.originalUrl?.message}
          {...register("originalUrl")}
        />

        <div className="group flex w-full flex-col gap-2">
          <label
            htmlFor="shortUrl"
            className={labelVariants({ error: !!errors.shortUrl })}
          >
            LINK ENCURTADO
          </label>

          <div
            className={inputVariants({
              error: !!errors.shortUrl,
              className: "flex items-center gap-0.5",
            })}
          >
            <span className="text-gray-300">brev.ly/</span>
            <input
              id="shortUrl"
              placeholder="link-encurtado"
              aria-invalid={!!errors.shortUrl}
              className="w-full bg-transparent text-gray-600 outline-none placeholder:text-gray-300"
              {...register("shortUrl")}
            />
          </div>

          {errors.shortUrl && (
            <span className="flex items-center gap-1 text-sm text-danger">
              <Warning size={16} weight="bold" />
              {errors.shortUrl.message}
            </span>
          )}
        </div>
      </div>

      <Button type="submit" disabled={!isValid || isSubmitting}>
        Salvar link
      </Button>
    </form>
  );
}
