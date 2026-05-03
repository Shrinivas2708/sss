"use client";
import * as React from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/lib/auth-context";

export function Providers({
  children,
  ...props
}: React.ComponentProps<typeof ThemeProvider>) {
  return (
    <AuthProvider>
      <ThemeProvider {...props}>
        {children}
      </ThemeProvider>
    </AuthProvider>
  );
}
