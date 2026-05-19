import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: ReactNode;
  title?: string;
  description?: string;
  actions?: ReactNode;
}

export function AppShell({
  children,
  title,
  description,
  actions,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {(title || description || actions) && (
          <header className="border-b bg-background sticky top-0 z-30">
            <div className="container mx-auto px-4 py-6 md:px-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1 pl-14 md:pl-0">
                  {title && (
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                      {title}
                    </h1>
                  )}
                  {description && (
                    <p className="text-sm text-muted-foreground md:text-base">
                      {description}
                    </p>
                  )}
                </div>
                {actions && <div className="flex gap-2">{actions}</div>}
              </div>
            </div>
          </header>
        )}
        <main className="flex-1 container mx-auto px-4 py-6 md:px-6 md:py-8 page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
