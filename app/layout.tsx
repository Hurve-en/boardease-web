import type { Metadata } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/geist-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BoardEase",
    template: "%s · BoardEase",
  },
  description: "Rooms, tenants, monthly bills and payments for boarding-house owners.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
