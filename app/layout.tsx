import type { Metadata } from "next";
import "./globals.css";
import "./index.css";
import { ReduxProvider } from "@/lib/store/ReduxProvider";
import AuthInitializer from "@/components/auth/AuthInitializer";
import { ToastProvider } from "@/components/shared/Toast";
import { AppSettingsProvider } from "@/lib/contexts/AppSettingsContext";
import { TestModeProvider } from "@/lib/contexts/TestModeContext";
import { ThemeProvider } from "@/lib/context/ThemeContext";
import DynamicTopLoader from "@/components/shared/DynamicTopLoader";

export const metadata: Metadata = {
  title: "Fotoyan - Admin Panel",
  description: "Admin panel for Fotoyan application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <ReduxProvider>
            <AuthInitializer>
              <AppSettingsProvider>
                <TestModeProvider>
                  <ToastProvider>
                    <DynamicTopLoader />
                    {children}
                  </ToastProvider>
                </TestModeProvider>
              </AppSettingsProvider>
            </AuthInitializer>
          </ReduxProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
