"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          classNames: {
            toast:
              "!rounded-xl !border !border-border !bg-card !text-foreground !shadow-lg",
          },
        }}
      />
    </SessionProvider>
  );
}
