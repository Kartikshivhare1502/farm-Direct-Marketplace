import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

interface ErrorAlertProps {
  title?: string;
  message: string;
  variant?: "error" | "warning" | "info";
}

export function ErrorAlert({
  title,
  message,
  variant = "error",
}: ErrorAlertProps) {
  const icons = {
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const Icon = icons[variant];

  return (
    <Alert variant={variant === "error" ? "destructive" : "default"}>
      <Icon className="h-4 w-4" />
      {title && <AlertTitle>{title}</AlertTitle>}
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
