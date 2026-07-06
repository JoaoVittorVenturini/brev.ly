import { Warning } from "@phosphor-icons/react";
import { useId, type ComponentProps } from "react";
import { tv } from "tailwind-variants";

export const labelVariants = tv({
  base: "text-xs font-semibold uppercase text-gray-500",
  variants: {
    error: {
      true: "text-danger",
      false: "group-focus-within:text-blue-base",
    },
  },
});

export const inputVariants = tv({
  base: "w-full rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-gray-600 outline-none transition-colors placeholder:text-gray-300 focus:border-blue-base",
  variants: {
    error: {
      true: "border-danger focus:border-danger",
      false: "",
    },
  },
});

type InputProps = ComponentProps<"input"> & {
  label?: string;
  errorMessage?: string;
};

export function Input({
  label,
  errorMessage,
  className,
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasError = !!errorMessage;

  return (
    <div className="group flex w-full flex-col gap-2">
      {label && (
        <label htmlFor={inputId} className={labelVariants({ error: hasError })}>
          {label}
        </label>
      )}

      <input
        id={inputId}
        aria-invalid={hasError}
        className={inputVariants({ error: hasError, className })}
        {...props}
      />

      {errorMessage && (
        <span className="flex items-center gap-1 text-sm text-danger">
          <Warning size={16} weight="bold" />
          {errorMessage}
        </span>
      )}
    </div>
  );
}
