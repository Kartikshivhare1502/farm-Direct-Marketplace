import {
  type ReactNode,
  type ReactElement,
  cloneElement,
  isValidElement,
} from "react";
import { Label } from "./ui/label";

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  description?: string;
  children: ReactNode;
  htmlFor?: string;
}

export function FormField({
  label,
  error,
  required,
  description,
  children,
  htmlFor,
}: FormFieldProps) {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  const descriptionId = htmlFor ? `${htmlFor}-description` : undefined;

  // Build aria-describedby string
  const ariaDescribedBy =
    [description && !error ? descriptionId : null, error ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  // Clone children to add aria attributes
  const enhancedChildren = isValidElement(children)
    ? cloneElement(children as ReactElement<any>, {
        "aria-describedby": ariaDescribedBy,
        "aria-invalid": error ? true : undefined,
      })
    : children;

  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {required && (
          <span className="text-destructive ml-1" aria-label="required">
            *
          </span>
        )}
      </Label>
      {enhancedChildren}
      {description && !error && (
        <p id={descriptionId} className="text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
